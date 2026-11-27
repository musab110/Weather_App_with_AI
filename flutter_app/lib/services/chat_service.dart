import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/app_models.dart';

class ChatResponsePayload {
  final String reply;
  final String? recommendedPlaceId;
  final WeatherTipCard? weatherTip;

  const ChatResponsePayload({
    required this.reply,
    this.recommendedPlaceId,
    this.weatherTip,
  });
}

class ChatService {
  // Point this to your deployed backend server URL (e.g. your App URL)
  static const String baseUrl = 'http://10.0.2.2:3000';

  static Future<ChatResponsePayload> sendMessage({
    required String message,
    required List<ChatMessage> history,
    required CityOption city,
    required WeatherData weather,
    required List<Place> places,
    required ChatStyle chatStyle,
    Place? focusedPlace,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/api/chat'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'message': message,
              'history': history
                  .map((m) => {'role': m.isUser ? 'user' : 'assistant', 'text': m.text})
                  .toList(),
              'cityName': city.fullName,
              'weather': {
                'tempC': weather.tempC,
                'highC': weather.highC,
                'lowC': weather.lowC,
                'condition': weather.condition,
                'humidity': weather.humidity,
                'windKmh': weather.windKmh,
                'uvLabel': weather.uvLabel,
              },
              'places': places
                  .map((p) => {
                        'id': p.id,
                        'name': p.name,
                        'categoryLabel': p.categoryLabel,
                        'distanceKm': p.distanceKm,
                        'rating': p.rating,
                        'address': p.address,
                        'weatherTip': p.weatherTip,
                      })
                  .toList(),
              'chatStyle': chatStyle.name,
              'focusedPlace': focusedPlace == null
                  ? null
                  : {
                      'name': focusedPlace.name,
                      'categoryLabel': focusedPlace.categoryLabel,
                      'distanceKm': focusedPlace.distanceKm,
                      'address': focusedPlace.address,
                    },
            }),
          )
          .timeout(const Duration(seconds: 15));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body) as Map<String, dynamic>;
        final tipJson = data['weatherTip'] as Map<String, dynamic>?;
        return ChatResponsePayload(
          reply: (data['reply'] ?? '').toString(),
          recommendedPlaceId: data['recommendedPlaceId'] as String?,
          weatherTip: tipJson == null
              ? null
              : WeatherTipCard(
                  timeLabel: (tipJson['timeLabel'] ?? '').toString(),
                  tagLabel: (tipJson['tagLabel'] ?? '').toString(),
                ),
        );
      }
    } catch (_) {
      // Fallback when offline / running standalone without backend
    }

    // Smart local contextual fallback if backend is unreachable
    final lower = message.trim();
    if (lower.contains('مقهى') || lower.contains('قهوة') || lower.contains('خارجية')) {
      return ChatResponsePayload(
        reply:
            'بناءً على طقس ${city.name} (${weather.tempC}°م ${weather.condition})، أنصحك بزيارة مقهى سحابة أو مقهى نسيم للاستمتاع بالجلسات الخارجية المظللة:',
        recommendedPlaceId: 'naseem-cafe',
      );
    }
    if (lower.contains('مظلة') || lower.contains('مطر')) {
      final rainy = weather.weatherCode >= 51;
      return ChatResponsePayload(
        reply: rainy
            ? 'نعم، يُنصح بأخذ مظلة اليوم في ${city.name} لوجود فرص أمطار (${weather.condition}).'
            : 'لا تحتاج لمظلة اليوم في ${city.name}، الأجواء ${weather.condition} والحرارة ${weather.tempC}°م.',
      );
    }
    return ChatResponsePayload(
      reply:
          'الأجواء في ${city.name} الآن ${weather.condition} بدرجة حرارة ${weather.tempC}°م ونسيم لطيف بسرعة ${weather.windKmh} كم/س، وهو وقت مناسب للخروج.',
      weatherTip: const WeatherTipCard(
        timeLabel: '5:00 م - الغروب',
        tagLabel: 'مثالي للخروج',
      ),
    );
  }
}
