import Foundation

/// What the iPhone app sends to the watch (as one JSON string), stored on the watch
/// in the shared app group so the watch-face complication can read it too.
struct RafiqPayload: Codable {
    struct Wird: Codable {
        var sur: String?        // surah name
        var day: Int?           // plan day
        var of: Int?            // plan length
        var title: String?      // «حفظ جديد: صفحة ٥» or a review title
        var label: String?      // «الآيات ١–٥»
        var done: Bool?
        var vs: [[String]]?     // [[verse number, verse text]]
    }
    struct Dhikr: Codable, Identifiable, Hashable {
        var id: Int { (t + (s ?? "")).hashValue }
        var t: String           // text
        var c: Int              // times to say it
        var s: String?          // source
        var n: String?          // name (verse adhkar)
    }
    struct Adhkar: Codable {
        var m: [Dhikr]?         // morning
        var e: [Dhikr]?         // evening
    }
    var v: Int?
    var city: String?
    var gen: Double?            // when the phone made it (seconds since 1970)
    var pr: [[Double]]?         // per day: fajr, sunrise, dhuhr, asr, maghrib, isha (seconds since 1970)
    var iq: [String: Int]?      // minutes from adhan to iqama
    var wird: Wird?
    var adk: Adhkar?
    var dh: [Dhikr]?        // short general adhkar (iPhone widgets)
}

struct PrayerTime: Identifiable, Hashable {
    var id: String { key + String(Int(at.timeIntervalSince1970)) }
    let key: String
    let at: Date
    let iqama: Date?

    var name: String {
        if key == "dhuhr" && Calendar.current.component(.weekday, from: at) == 6 { return "الجمعة" }
        return RafiqStore.names[key] ?? key
    }
}

enum RafiqStore {
    static let group = "group.com.belhadia.rafiq"
    static let key = "rafiq.payload"
    static let keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]
    static let names = ["fajr": "الفجر", "sunrise": "الشروق", "dhuhr": "الظهر", "asr": "العصر", "maghrib": "المغرب", "isha": "العشاء"]
    static let ar = Locale(identifier: "ar_SA@numbers=arab")

    static var defaults: UserDefaults { UserDefaults(suiteName: group) ?? .standard }

    static func save(json: String) {
        defaults.set(json, forKey: key)
        UserDefaults.standard.set(json, forKey: key)   // fallback when the app group is unavailable
    }

    static func load() -> RafiqPayload? {
        guard let s = defaults.string(forKey: key) ?? UserDefaults.standard.string(forKey: key),
              let d = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(RafiqPayload.self, from: d)
    }

    /// Every time in the payload (sunrise included), oldest first.
    static func allTimes(_ p: RafiqPayload?) -> [PrayerTime] {
        guard let p, let days = p.pr else { return [] }
        var out: [PrayerTime] = []
        for day in days {
            for (i, k) in keys.enumerated() where i < day.count && day[i] > 0 {
                let at = Date(timeIntervalSince1970: day[i])
                var iq: Date? = nil
                if k != "sunrise", let m = p.iq?[k], m > 0 {
                    let friday = k == "dhuhr" && Calendar.current.component(.weekday, from: at) == 6
                    if !friday { iq = at.addingTimeInterval(Double(m) * 60) }
                }
                out.append(PrayerTime(key: k, at: at, iqama: iq))
            }
        }
        return out.sorted { $0.at < $1.at }
    }

    /// The five prayers (no sunrise) from a given moment on.
    static func upcoming(_ p: RafiqPayload?, from now: Date = Date()) -> [PrayerTime] {
        allTimes(p).filter { $0.key != "sunrise" && $0.at > now }
    }

    /// All six times of the day that contains `date`.
    static func day(_ p: RafiqPayload?, of date: Date = Date()) -> [PrayerTime] {
        let cal = Calendar.current
        return allTimes(p).filter { cal.isDate($0.at, inSameDayAs: date) }
    }

    static func hm(_ d: Date) -> String {
        let f = DateFormatter()
        f.locale = ar
        f.dateFormat = "HH:mm"
        return digits(f.string(from: d))
    }

    /// Arabic-Indic digits, as the app shows them
    static func digits(_ s: String) -> String {
        let d = Array("٠١٢٣٤٥٦٧٨٩")
        return String(s.map { c in c.isASCII && c.isNumber ? d[Int(String(c))!] : c })
    }

    static func num(_ n: Int) -> String {
        let f = NumberFormatter()
        f.locale = ar
        return digits(f.string(from: NSNumber(value: n)) ?? String(n))
    }
}
