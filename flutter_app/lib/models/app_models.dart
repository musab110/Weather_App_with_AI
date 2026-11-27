import 'package:flutter/material.dart';

enum PlaceCategory { restaurant, cafe, pharmacy, hospital }

enum TempUnit { celsius, fahrenheit }

enum ChatStyle { concise, detailed, friendly }

enum ThreadGroup { today, yesterday, week }

class ForecastDay {
  final String date;
  final int highC;
  final int lowC;
  final String condition;
  final int weatherCode;

  const ForecastDay({
    required this.date,
    required this.highC,
    required this.lowC,
    required this.condition,
    required this.weatherCode,
  });
}

class WeatherData {
  final int tempC;
  final int highC;
  final int lowC;
  final int humidity;
  final int windKmh;
  final String uvLabel;
  final int uvValue;
  final String condition;
  final int weatherCode;
  final bool isDay;
  final List<ForecastDay> forecast;

  const WeatherData({
    required this.tempC,
    required this.highC,
    required this.lowC,
    required this.humidity,
    required this.windKmh,
    required this.uvLabel,
    required this.uvValue,
    required this.condition,
    required this.weatherCode,
    required this.isDay,
    required this.forecast,
  });

  int displayTemp(TempUnit unit) =>
      unit == TempUnit.fahrenheit ? ((tempC * 9) / 5 + 32).round() : tempC;

  int displayValue(int celsius, TempUnit unit) =>
      unit == TempUnit.fahrenheit ? ((celsius * 9) / 5 + 32).round() : celsius;
}

class CityOption {
  final String id;
  final String name;
  final String country;
  final String fullName;
  final double lat;
  final double lon;
  final WeatherData defaultWeather;

  const CityOption({
    required this.id,
    required this.name,
    required this.country,
    required this.fullName,
    required this.lat,
    required this.lon,
    required this.defaultWeather,
  });
}

class Place {
  final String id;
  final String name;
  final PlaceCategory category;
  final String categoryLabel;
  final String subtitle;
  final double distanceKm;
  final double rating;
  final int reviewCount;
  final String address;
  final String hours;
  final bool isOpenNow;
  final String phone;
  final String imageUrl;
  final String mapImageUrl;
  final String weatherTip;
  final double lat;
  final double lon;

  const Place({
    required this.id,
    required this.name,
    required this.category,
    required this.categoryLabel,
    required this.subtitle,
    required this.distanceKm,
    required this.rating,
    required this.reviewCount,
    required this.address,
    required this.hours,
    required this.isOpenNow,
    required this.phone,
    required this.imageUrl,
    required this.mapImageUrl,
    required this.weatherTip,
    required this.lat,
    required this.lon,
  });

  String get formattedDistance => distanceKm < 1
      ? '${(distanceKm * 1000).round()} م'
      : '${distanceKm.toStringAsFixed(distanceKm % 1 == 0 ? 0 : 1)} كم';
}

class WeatherTipCard {
  final String timeLabel;
  final String tagLabel;

  const WeatherTipCard({
    required this.timeLabel,
    required this.tagLabel,
  });
}

class ChatMessage {
  final String id;
  final bool isUser;
  final String text;
  final String timestampLabel;
  final WeatherTipCard? weatherTip;
  final String? recommendedPlaceId;

  const ChatMessage({
    required this.id,
    required this.isUser,
    required this.text,
    required this.timestampLabel,
    this.weatherTip,
    this.recommendedPlaceId,
  });
}

class ChatThread {
  final String id;
  final String title;
  final String subtitle;
  final ThreadGroup group;
  final List<ChatMessage> messages;

  const ChatThread({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.group,
    required this.messages,
  });

  ChatThread copyWith({
    String? title,
    String? subtitle,
    List<ChatMessage>? messages,
  }) {
    return ChatThread(
      id: id,
      title: title ?? this.title,
      subtitle: subtitle ?? this.subtitle,
      group: group,
      messages: messages ?? this.messages,
    );
  }
}

class UserProfile {
  final bool isAuthenticated;
  final String name;
  final String email;
  final String tierLabel;
  final List<String> savedCityIds;

  const UserProfile({
    required this.isAuthenticated,
    required this.name,
    required this.email,
    required this.tierLabel,
    required this.savedCityIds,
  });

  UserProfile copyWith({
    bool? isAuthenticated,
    String? name,
    String? email,
    String? tierLabel,
    List<String>? savedCityIds,
  }) {
    return UserProfile(
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      name: name ?? this.name,
      email: email ?? this.email,
      tierLabel: tierLabel ?? this.tierLabel,
      savedCityIds: savedCityIds ?? this.savedCityIds,
    );
  }
}

class AppSettings {
  final TempUnit tempUnit;
  final bool autoGps;
  final bool rainAlerts;
  final ChatStyle chatStyle;
  final ThemeMode themeMode;
  final int cacheMb;

  const AppSettings({
    this.tempUnit = TempUnit.celsius,
    this.autoGps = true,
    this.rainAlerts = true,
    this.chatStyle = ChatStyle.concise,
    this.themeMode = ThemeMode.dark,
    this.cacheMb = 42,
  });

  AppSettings copyWith({
    TempUnit? tempUnit,
    bool? autoGps,
    bool? rainAlerts,
    ChatStyle? chatStyle,
    ThemeMode? themeMode,
    int? cacheMb,
  }) {
    return AppSettings(
      tempUnit: tempUnit ?? this.tempUnit,
      autoGps: autoGps ?? this.autoGps,
      rainAlerts: rainAlerts ?? this.rainAlerts,
      chatStyle: chatStyle ?? this.chatStyle,
      themeMode: themeMode ?? this.themeMode,
      cacheMb: cacheMb ?? this.cacheMb,
    );
  }
}
