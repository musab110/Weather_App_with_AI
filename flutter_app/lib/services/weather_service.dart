import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/app_models.dart';

class WeatherService {
  static String _mapCodeToArabic(int code, bool isDay) {
    if (code == 0) return isDay ? 'مشمس وصافٍ' : 'سماء صافية ليلاً';
    if (code == 1 || code == 2) return 'مشمس جزئياً مع هواء عليل';
    if (code == 3) return 'غائم جزئياً';
    if (code == 45 || code == 48) return 'ضباب خفيف';
    if (code >= 51 && code <= 67) return 'أمطار خفيفة إلى متوسطة';
    if (code >= 80 && code <= 82) return 'زخات مطر متفرقة';
    if (code >= 95) return 'عواصف رعدية محتملة';
    return 'أجواء معتدلة';
  }

  static String _mapUvToArabic(double uv) {
    if (uv >= 8) return 'مرتفعة جداً';
    if (uv >= 6) return 'عالية';
    if (uv >= 3) return 'متوسطة';
    return 'منخفضة';
  }

  static Future<WeatherData?> fetchLiveWeather(double lat, double lon) async {
    final uri = Uri.parse(
      'https://api.open-meteo.com/v1/forecast'
      '?latitude=$lat&longitude=$lon'
      '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day'
      '&daily=temperature_2m_max,temperature_2m_min,uv_index_max,weather_code'
      '&timezone=auto&forecast_days=5',
    );

    try {
      final response = await http.get(uri).timeout(const Duration(seconds: 8));
      if (response.statusCode != 200) return null;

      final data = jsonDecode(response.body) as Map<String, dynamic>;
      final current = (data['current'] ?? <String, dynamic>{}) as Map<String, dynamic>;
      final daily = (data['daily'] ?? <String, dynamic>{}) as Map<String, dynamic>;

      final tempC = ((current['temperature_2m'] ?? 28) as num).round();
      final highList = (daily['temperature_2m_max'] ?? []) as List<dynamic>;
      final lowList = (daily['temperature_2m_min'] ?? []) as List<dynamic>;
      final uvList = (daily['uv_index_max'] ?? []) as List<dynamic>;
      final codeList = (daily['weather_code'] ?? []) as List<dynamic>;
      final timeList = (daily['time'] ?? []) as List<dynamic>;

      final highC = highList.isNotEmpty ? (highList[0] as num).round() : tempC + 3;
      final lowC = lowList.isNotEmpty ? (lowList[0] as num).round() : tempC - 8;
      final humidity = ((current['relative_humidity_2m'] ?? 22) as num).round();
      final windKmh = ((current['wind_speed_10m'] ?? 14) as num).round();
      final uvMax = uvList.isNotEmpty ? (uvList[0] as num).toDouble() : 7.0;
      final weatherCode = ((current['weather_code'] ?? 0) as num).toInt();
      final isDay = (current['is_day'] ?? 1) != 0;

      final forecast = <ForecastDay>[];
      for (var i = 0; i < timeList.length; i++) {
        final code = i < codeList.length ? (codeList[i] as num).toInt() : 0;
        forecast.add(
          ForecastDay(
            date: i == 0 ? 'اليوم' : (i == 1 ? 'غداً' : timeList[i].toString().substring(5)),
            highC: i < highList.length ? (highList[i] as num).round() : highC,
            lowC: i < lowList.length ? (lowList[i] as num).round() : lowC,
            condition: _mapCodeToArabic(code, true),
            weatherCode: code,
          ),
        );
      }

      return WeatherData(
        tempC: tempC,
        highC: highC,
        lowC: lowC,
        humidity: humidity,
        windKmh: windKmh,
        uvLabel: _mapUvToArabic(uvMax),
        uvValue: uvMax.round(),
        condition: _mapCodeToArabic(weatherCode, isDay),
        weatherCode: weatherCode,
        isDay: isDay,
        forecast: forecast,
      );
    } catch (_) {
      return null;
    }
  }
}
