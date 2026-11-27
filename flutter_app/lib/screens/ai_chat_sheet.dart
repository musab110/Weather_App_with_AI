import 'package:flutter/material.dart';
import '../models/app_models.dart';
import '../services/chat_service.dart';
import '../theme/app_theme.dart';

class AiChatSheet extends StatefulWidget {
  final CityOption city;
  final WeatherData weather;
  final AppSettings settings;
  final List<Place> places;
  final List<ChatThread> threads;
  final String activeThreadId;
  final ValueChanged<String> onSelectThread;
  final VoidCallback onCreateNewThread;
  final void Function(String threadId, List<ChatMessage> newMessages, {String? title})
      onAppendMessages;
  final VoidCallback onClearAllThreads;
  final ValueChanged<Place> onOpenPlaceDetails;
  final Place? focusedPlace;
  final String? initialPrompt;

  const AiChatSheet({
    super.key,
    required this.city,
    required this.weather,
    required this.settings,
    required this.places,
    required this.threads,
    required this.activeThreadId,
    required this.onSelectThread,
    required this.onCreateNewThread,
    required this.onAppendMessages,
    required this.onClearAllThreads,
    required this.onOpenPlaceDetails,
    this.focusedPlace,
    this.initialPrompt,
  });

  @override
  State<AiChatSheet> createState() => _AiChatSheetState();
}

class _AiChatSheetState extends State<AiChatSheet> {
  final TextEditingController _inputController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  bool _isSending = false;
  bool _isHistoryOpen = false;

  @override
  void initState() {
    super.initState();
    if (widget.initialPrompt != null) {
      _inputController.text = widget.initialPrompt!;
    }
  }

  @override
  void dispose() {
    _inputController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  ChatThread get _activeThread => widget.threads.firstWhere(
        (t) => t.id == widget.activeThreadId,
        orElse: () => widget.threads.first,
      );

  Future<void> _sendMessage(String text) async {
    final trimmed = text.trim();
    if (trimmed.isEmpty || _isSending) return;

    final thread = _activeThread;
    _inputController.clear();

    final userMsg = ChatMessage(
      id: 'u-${DateTime.now().millisecondsSinceEpoch}',
      isUser: true,
      text: trimmed,
      timestampLabel: 'الآن',
    );

    final shouldRename = thread.messages.length <= 1 || thread.title == 'محادثة جديدة';
    widget.onAppendMessages(
      thread.id,
      [userMsg],
      title: shouldRename
          ? (trimmed.length > 34 ? '${trimmed.substring(0, 34)}...' : trimmed)
          : null,
    );

    setState(() => _isSending = true);
    _scrollToBottom();

    final payload = await ChatService.sendMessage(
      message: trimmed,
      history: [...thread.messages, userMsg],
      city: widget.city,
      weather: widget.weather,
      places: widget.places,
      chatStyle: widget.settings.chatStyle,
      focusedPlace: widget.focusedPlace,
    );

    if (!mounted) return;

    final aiMsg = ChatMessage(
      id: 'a-${DateTime.now().millisecondsSinceEpoch}',
      isUser: false,
      text: payload.reply,
      timestampLabel: 'الآن',
      weatherTip: payload.weatherTip,
      recommendedPlaceId: payload.recommendedPlaceId,
    );

    widget.onAppendMessages(thread.id, [aiMsg]);
    setState(() => _isSending = false);
    _scrollToBottom();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent + 120,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final thread = _activeThread;
    final unit = widget.settings.tempUnit;

    return Container(
      height: MediaQuery.of(context).size.height * 0.88,
      decoration: BoxDecoration(
        color: isDark
            ? AppColors.darkSurfaceContainerLow
            : AppColors.lightSurfaceContainerLow,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
        border: Border.all(
          color: theme.colorScheme.outlineVariant.withValues(alpha: 0.4),
        ),
      ),
      child: Stack(
        children: [
          Column(
            children: [
              // Drag Handle
              Padding(
                padding: const EdgeInsets.only(top: 10, bottom: 4),
                child: Container(
                  width: 42,
                  height: 5,
                  decoration: BoxDecoration(
                    color: theme.colorScheme.outlineVariant.withValues(alpha: 0.6),
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
              ),

              // Sheet Header
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  border: Border(
                    bottom: BorderSide(
                      color: theme.colorScheme.outlineVariant.withValues(alpha: 0.35),
                    ),
                  ),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    IconButton(
                      onPressed: () => setState(() => _isHistoryOpen = true),
                      tooltip: 'سجل المحادثات',
                      style: IconButton.styleFrom(
                        backgroundColor: isDark
                            ? AppColors.darkSurfaceContainer
                            : AppColors.lightSurfaceContainerHigh,
                      ),
                      icon: const Icon(Icons.menu_rounded),
                    ),
                    Row(
                      children: [
                        Container(
                          width: 36,
                          height: 36,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(12),
                            gradient: const LinearGradient(
                              colors: [AppColors.primaryContainer, AppColors.primary],
                            ),
                          ),
                          child: const Icon(
                            Icons.auto_awesome_rounded,
                            color: AppColors.onPrimary,
                            size: 20,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'دردشة ذكية',
                              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                            ),
                            Text(
                              'متصل بالطقس اللحظي لـ${widget.city.name}',
                              style: TextStyle(fontSize: 12, color: theme.colorScheme.outline),
                            ),
                          ],
                        ),
                      ],
                    ),
                    IconButton(
                      onPressed: () => Navigator.of(context).pop(),
                      tooltip: 'إغلاق',
                      style: IconButton.styleFrom(
                        backgroundColor: isDark
                            ? AppColors.darkSurfaceContainer
                            : AppColors.lightSurfaceContainerHigh,
                      ),
                      icon: const Icon(Icons.close_rounded),
                    ),
                  ],
                ),
              ),

              // Chat Messages
              Expanded(
                child: ListView(
                  controller: _scrollController,
                  padding: const EdgeInsets.all(16),
                  children: [
                    Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                        decoration: BoxDecoration(
                          color: isDark
                              ? AppColors.darkSurfaceContainer
                              : AppColors.lightSurfaceContainerHigh,
                          borderRadius: BorderRadius.circular(999),
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant.withValues(alpha: 0.4),
                          ),
                        ),
                        child: Text(
                          'اليوم • ${widget.city.name}، ${widget.weather.displayTemp(unit)}° ${widget.weather.condition}',
                          style: TextStyle(
                            fontSize: 12,
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    ...thread.messages.map((msg) {
                      if (msg.isUser) {
                        return Align(
                          alignment: Alignment.centerRight,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                constraints: BoxConstraints(
                                  maxWidth: MediaQuery.of(context).size.width * 0.78,
                                ),
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 16,
                                  vertical: 12,
                                ),
                                decoration: const BoxDecoration(
                                  color: AppColors.primaryButton,
                                  borderRadius: BorderRadius.only(
                                    topLeft: Radius.circular(18),
                                    bottomLeft: Radius.circular(18),
                                    bottomRight: Radius.circular(18),
                                    topRight: Radius.circular(4),
                                  ),
                                ),
                                child: Text(
                                  msg.text,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 14,
                                    height: 1.5,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                msg.timestampLabel,
                                style: TextStyle(
                                  fontSize: 11,
                                  color: theme.colorScheme.outline,
                                ),
                              ),
                              const SizedBox(height: 12),
                            ],
                          ),
                        );
                      }

                      final recommendedPlace = msg.recommendedPlaceId == null
                          ? null
                          : widget.places.cast<Place?>().firstWhere(
                                (p) => p?.id == msg.recommendedPlaceId,
                                orElse: () => null,
                              );

                      return Align(
                        alignment: Alignment.centerLeft,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Container(
                              constraints: BoxConstraints(
                                maxWidth: MediaQuery.of(context).size.width * 0.84,
                              ),
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: isDark
                                    ? AppColors.darkSurfaceCardAlt
                                    : AppColors.lightSurfaceCard,
                                borderRadius: const BorderRadius.only(
                                  topRight: Radius.circular(18),
                                  bottomLeft: Radius.circular(18),
                                  bottomRight: Radius.circular(18),
                                  topLeft: Radius.circular(4),
                                ),
                                border: Border.all(
                                  color: theme.colorScheme.outlineVariant
                                      .withValues(alpha: 0.4),
                                ),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    msg.text,
                                    style: const TextStyle(fontSize: 14, height: 1.55),
                                  ),
                                  if (msg.weatherTip != null) ...[
                                    const SizedBox(height: 10),
                                    Container(
                                      padding: const EdgeInsets.all(10),
                                      decoration: BoxDecoration(
                                        color: isDark
                                            ? AppColors.darkSurfaceBase
                                            : AppColors.lightSurface,
                                        borderRadius: BorderRadius.circular(12),
                                        border: Border.all(
                                          color: theme.colorScheme.outlineVariant
                                              .withValues(alpha: 0.4),
                                        ),
                                      ),
                                      child: Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.spaceBetween,
                                        children: [
                                          Row(
                                            children: [
                                              const Icon(
                                                Icons.wb_sunny_rounded,
                                                color: AppColors.secondary,
                                                size: 18,
                                              ),
                                              const SizedBox(width: 8),
                                              Text(
                                                msg.weatherTip!.timeLabel,
                                                style: const TextStyle(
                                                  fontSize: 13,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                            ],
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 10,
                                              vertical: 4,
                                            ),
                                            decoration: BoxDecoration(
                                              color: theme.colorScheme.primary
                                                  .withValues(alpha: 0.15),
                                              borderRadius: BorderRadius.circular(999),
                                            ),
                                            child: Text(
                                              msg.weatherTip!.tagLabel,
                                              style: TextStyle(
                                                fontSize: 11,
                                                fontWeight: FontWeight.w600,
                                                color: theme.colorScheme.primary,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                  if (recommendedPlace != null) ...[
                                    const SizedBox(height: 10),
                                    InkWell(
                                      onTap: () {
                                        Navigator.of(context).pop();
                                        widget.onOpenPlaceDetails(recommendedPlace);
                                      },
                                      borderRadius: BorderRadius.circular(12),
                                      child: Container(
                                        padding: const EdgeInsets.all(10),
                                        decoration: BoxDecoration(
                                          color: isDark
                                              ? AppColors.darkSurfaceBase
                                              : AppColors.lightSurface,
                                          borderRadius: BorderRadius.circular(12),
                                          border: Border.all(
                                            color: theme.colorScheme.outlineVariant
                                                .withValues(alpha: 0.4),
                                          ),
                                        ),
                                        child: Row(
                                          children: [
                                            ClipRRect(
                                              borderRadius: BorderRadius.circular(10),
                                              child: Image.network(
                                                recommendedPlace.imageUrl,
                                                width: 58,
                                                height: 58,
                                                fit: BoxFit.cover,
                                                errorBuilder: (_, __, ___) => Container(
                                                  width: 58,
                                                  height: 58,
                                                  color: AppColors.darkSurfaceCard,
                                                  child: const Icon(Icons.local_cafe_rounded),
                                                ),
                                              ),
                                            ),
                                            const SizedBox(width: 10),
                                            Expanded(
                                              child: Column(
                                                crossAxisAlignment:
                                                    CrossAxisAlignment.start,
                                                children: [
                                                  Text(
                                                    recommendedPlace.name,
                                                    maxLines: 1,
                                                    overflow: TextOverflow.ellipsis,
                                                    style: const TextStyle(
                                                      fontSize: 14,
                                                      fontWeight: FontWeight.w600,
                                                    ),
                                                  ),
                                                  Text(
                                                    '${recommendedPlace.subtitle} • ${recommendedPlace.formattedDistance}',
                                                    maxLines: 1,
                                                    overflow: TextOverflow.ellipsis,
                                                    style: TextStyle(
                                                      fontSize: 12,
                                                      color: theme
                                                          .colorScheme.onSurfaceVariant,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 2),
                                                  Row(
                                                    children: [
                                                      const Icon(
                                                        Icons.star_rounded,
                                                        size: 16,
                                                        color: AppColors.secondaryContainer,
                                                      ),
                                                      const SizedBox(width: 4),
                                                      Text(
                                                        '${recommendedPlace.rating}',
                                                        style: const TextStyle(
                                                          fontSize: 12,
                                                          fontWeight: FontWeight.w600,
                                                        ),
                                                      ),
                                                      const SizedBox(width: 4),
                                                      Text(
                                                        '(${recommendedPlace.reviewCount} تقييم)',
                                                        style: TextStyle(
                                                          fontSize: 11,
                                                          color: theme.colorScheme.outline,
                                                        ),
                                                      ),
                                                    ],
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              msg.timestampLabel,
                              style: TextStyle(
                                fontSize: 11,
                                color: theme.colorScheme.outline,
                              ),
                            ),
                            const SizedBox(height: 12),
                          ],
                        ),
                      );
                    }),
                    if (_isSending)
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 10,
                          ),
                          decoration: BoxDecoration(
                            color: isDark
                                ? AppColors.darkSurfaceCardAlt
                                : AppColors.lightSurfaceCard,
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Text(
                            'المساعد يحلل بيانات الطقس...',
                            style: TextStyle(
                              fontSize: 12,
                              color: theme.colorScheme.outline,
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),

              // Quick Prompt Suggestion Chips
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Row(
                  children: [
                    'مقاهي بجلسة خارجية',
                    'هل أحتاج مظلة؟',
                    'توقعات عطلة نهاية الأسبوع',
                  ]
                      .map(
                        (chip) => Padding(
                          padding: const EdgeInsets.only(left: 8),
                          child: ActionChip(
                            label: Text(chip, style: const TextStyle(fontSize: 12)),
                            onPressed: () => _sendMessage(chip),
                          ),
                        ),
                      )
                      .toList(),
                ),
              ),

              // Input Bar
              SafeArea(
                top: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 14),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                    decoration: BoxDecoration(
                      color: isDark
                          ? AppColors.darkSurfaceContainer
                          : AppColors.lightSurfaceCard,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: theme.colorScheme.outlineVariant.withValues(alpha: 0.5),
                      ),
                    ),
                    child: Row(
                      children: [
                        IconButton(
                          onPressed: () {
                            _inputController.text =
                                'كيف الطقس في ${widget.city.name} الآن وما أفضل مكان قريب؟';
                          },
                          tooltip: 'طقس موقعي الحالي',
                          icon: Icon(
                            Icons.location_on_outlined,
                            color: theme.colorScheme.outline,
                          ),
                        ),
                        Expanded(
                          child: TextField(
                            controller: _inputController,
                            textInputAction: TextInputAction.send,
                            onSubmitted: _sendMessage,
                            decoration: const InputDecoration(
                              hintText: 'اسألني عن الطقس أو الأماكن القريبة...',
                              border: InputBorder.none,
                              isDense: true,
                            ),
                          ),
                        ),
                        IconButton(
                          onPressed: () => _sendMessage(_inputController.text),
                          style: IconButton.styleFrom(
                            backgroundColor: AppColors.primaryButton,
                            foregroundColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                          icon: const Icon(Icons.send_rounded, size: 18),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),

          // Chat History Drawer Overlay (Slides from right in RTL)
          if (_isHistoryOpen) ...[
            GestureDetector(
              onTap: () => setState(() => _isHistoryOpen = false),
              child: Container(color: Colors.black.withValues(alpha: 0.6)),
            ),
            Align(
              alignment: Alignment.centerRight,
              child: Container(
                width: MediaQuery.of(context).size.width * 0.82,
                color: isDark
                    ? AppColors.darkSurfaceContainerLow
                    : AppColors.lightSurfaceContainerLow,
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            'سجل المحادثات',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                          ),
                          IconButton(
                            onPressed: () => setState(() => _isHistoryOpen = false),
                            icon: const Icon(Icons.close_rounded),
                          ),
                        ],
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: SizedBox(
                        width: double.infinity,
                        child: FilledButton.icon(
                          onPressed: () {
                            widget.onCreateNewThread();
                            setState(() => _isHistoryOpen = false);
                          },
                          style: FilledButton.styleFrom(
                            backgroundColor: AppColors.primaryButton,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(14),
                            ),
                          ),
                          icon: const Icon(Icons.add_rounded),
                          label: const Text('محادثة جديدة'),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Expanded(
                      child: ListView(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        children: widget.threads
                            .map(
                              (t) => ListTile(
                                selected: t.id == thread.id,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                leading: const Icon(Icons.chat_bubble_outline_rounded, size: 18),
                                title: Text(
                                  t.title,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: 14),
                                ),
                                subtitle: Text(
                                  t.subtitle,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: 11),
                                ),
                                onTap: () {
                                  widget.onSelectThread(t.id);
                                  setState(() => _isHistoryOpen = false);
                                },
                              ),
                            )
                            .toList(),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('سجل متزامن', style: TextStyle(fontSize: 12)),
                          TextButton(
                            onPressed: () {
                              widget.onClearAllThreads();
                              setState(() => _isHistoryOpen = false);
                            },
                            child: Text(
                              'مسح الكل',
                              style: TextStyle(color: theme.colorScheme.error),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
