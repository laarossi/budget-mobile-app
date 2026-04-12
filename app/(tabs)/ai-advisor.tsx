import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { Fonts, Colors } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GradientBackground } from '@/components/gradient-background';
import { aiService } from '@/services/ai.service';
import { AiMessage } from '@/services/api-types';
import {Send, Bot, User, RefreshCcw, Plus, ArrowRight, Check, X, Sparkles, Cpu, Zap, ShieldCheck} from 'lucide-react-native';
import Markdown from 'react-native-markdown-display';
import { useThemeColor } from '@/hooks/use-theme-color';
import * as Animated from 'react-native-reanimated';
import { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence } from 'react-native-reanimated';

// Special role to distinguish tool-use processing bubbles from real messages
type MessageRole = 'user' | 'assistant' | 'tool_processing' | 'confirmation';

export interface ConfirmActionPayload {
  entityType: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  fields: Record<string, any>;
  metadata?: Record<string, any>;
}

// @ts-ignore
interface ChatMessage extends AiMessage {
  role: MessageRole;
  isProcessing?: boolean; // true while tool is running
  confirmations?: ConfirmActionPayload[];
}

const LoadingDots = ({ color }: { color: string }) => {
  const dot1 = useSharedValue(0.4);
  const dot2 = useSharedValue(0.4);
  const dot3 = useSharedValue(0.4);

  useEffect(() => {
    dot1.value = withRepeat(withTiming(1, { duration: 600 }), -1, true);
    setTimeout(() => {
      dot2.value = withRepeat(withTiming(1, { duration: 600 }), -1, true);
    }, 200);
    setTimeout(() => {
      dot3.value = withRepeat(withTiming(1, { duration: 600 }), -1, true);
    }, 400);
  }, []);

  const dotStyle1 = useAnimatedStyle(() => ({ opacity: dot1.value }));
  const dotStyle2 = useAnimatedStyle(() => ({ opacity: dot2.value }));
  const dotStyle3 = useAnimatedStyle(() => ({ opacity: dot3.value }));

  return (
      <View style={styles.dotsRow}>
        <Animated.default.View style={[styles.dot, { backgroundColor: color }, dotStyle1]} />
        <Animated.default.View style={[styles.dot, { backgroundColor: color }, dotStyle2]} />
        <Animated.default.View style={[styles.dot, { backgroundColor: color }, dotStyle3]} />
      </View>
  );
};

const AgentCore = ({ isTyping, tintColor }: { isTyping: boolean; tintColor: string }) => {
  const pulse = useSharedValue(1);
  const rotate = useSharedValue(0);
  const heartScale = useSharedValue(1);

  useEffect(() => {
    // Continuous heartbeat animation
    heartScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    if (isTyping) {
      pulse.value = withRepeat(withTiming(1.15, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
      rotate.value = withRepeat(withTiming(360, { duration: 5000, easing: Easing.linear }), -1, false);
    } else {
      pulse.value = withTiming(1, { duration: 800 });
      rotate.value = withTiming(0, { duration: 800 });
    }
  }, [isTyping]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: isTyping ? pulse.value : heartScale.value },
      { rotate: `${rotate.value}deg` }
    ],
    opacity: withTiming(isTyping ? 1 : 0.8, { duration: 500 }),
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: (isTyping ? pulse.value : heartScale.value) * 1.15 }],
    opacity: withTiming(isTyping ? 0.6 : 0.3, { duration: 500 }),
  }));

  return (
    <View style={styles.agentCoreContainer}>
      <Animated.default.View style={[styles.agentCoreRing, { borderColor: tintColor }, ringStyle]} />
      <Animated.default.View style={[styles.agentCore, { backgroundColor: tintColor }, animatedStyle]}>
        <Bot size={32} color="#fff" />
      </Animated.default.View>
      {isTyping && (
        <ThemedText style={[styles.agentStatus, { color: tintColor }]}>
          ANALYZING...
        </ThemedText>
      )}
    </View>
  );
};

const Scanline = () => {
  const translateY = useSharedValue(-100);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(600, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.default.View style={[styles.scanline, animatedStyle]} />;
};

const ProcessingBubble = ({ color, content }: { color: string; content?: string }) => (
    <View style={styles.processingBubble}>
      <LoadingDots color={color} />
      <ThemedText style={[styles.processingText, { color }]}>
        {content || 'Fetching your data...'}
      </ThemedText>
    </View>
);

const ConfirmationBlock = ({ 
  confirmations, 
  onConfirm, 
  onReject,
  tintColor,
  borderColor,
  textColor,
  secondaryTextColor
}: { 
  confirmations: ConfirmActionPayload[]; 
  onConfirm: () => void;
  onReject: () => void;
  tintColor: string;
  borderColor: string;
  textColor: string;
  secondaryTextColor: string;
}) => {
  return (
    <View style={styles.confirmationBlock}>
      {confirmations.map((conf, index) => (
        <React.Fragment key={index}>
          <View style={styles.confirmationItem}>
            <View style={styles.confirmationHeader}>
              <ThemedText style={styles.confirmationAction}>
                {conf.action} {conf.entityType}
              </ThemedText>
              {conf.metadata?.accountName && (
                <ThemedText style={[styles.confirmationMetadata, { color: secondaryTextColor }]}>
                  {conf.metadata.accountName}
                </ThemedText>
              )}
            </View>
            
            <View style={styles.confirmationFields}>
              {Object.entries(conf.fields).map(([key, value]) => (
                <View key={key} style={styles.confirmationField}>
                  <ThemedText style={[styles.fieldLabel, { color: secondaryTextColor }]}>
                    {key}:
                  </ThemedText>
                  <ThemedText style={styles.fieldValue}>
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
          {index < confirmations.length - 1 && (
            <View style={[styles.separator, { backgroundColor: borderColor }]} />
          )}
        </React.Fragment>
      ))}
      
      <View style={styles.confirmationButtons}>
        <TouchableOpacity 
          style={[styles.confirmButton, { backgroundColor: '#27AE60' }]} 
          onPress={onConfirm}
        >
          <Check size={18} color="#fff" />
          <ThemedText style={styles.buttonText}>Approve</ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.rejectButton, { borderColor: '#EB5757', borderWidth: 1 }]} 
          onPress={onReject}
        >
          <X size={18} color="#EB5757" />
          <ThemedText style={[styles.buttonText, { color: '#EB5757' }]}>Reject</ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function AiAdvisorScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentAssistantMessageId, setCurrentAssistantMessageId] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const insets = useSafeAreaInsets();
  // ID of the current tool_processing bubble so we can remove it when done
  const processingBubbleIdRef = useRef<string | null>(null);

  const flatListRef = useRef<FlatList>(null);
  const tintColor = useThemeColor({}, 'tint');
  const surfaceColor = useThemeColor({}, 'surface');
  const elevatedColor = useThemeColor({}, 'elevated');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');

  const predefinedPrompts = [
    "How can I save more this month?",
    "Show my biggest expenses",
    "What is my current balance?",
    "Help me create a budget",
    "How am I doing on my goals?",
    "Tips to reduce my debt",
    "Analyze my spending habits"
  ];

  useEffect(() => {
    loadChat();
  }, []);

  const loadChat = async () => {
    setIsLoading(true);
    try {
      const savedId = await aiService.getSavedConversationId();
      if (savedId) {
        const history = await aiService.getChatHistory(savedId);
        const messages = history.data?.messages || [];
        
        if (messages.length > 0) {
          const lastMessage = messages[messages.length - 1];
          const lastMessageDate = new Date(lastMessage.createdAt);
          const now = new Date();
          const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

          if (lastMessageDate < oneHourAgo) {
            console.log('[AI Advisor] Last message is older than 1 hour, starting a new conversation');
            await aiService.clearSavedConversationId();
            setConversationId(null);
            setMessages([]);
            setIsLoading(false);
            return;
          }
        } else if (savedId) {
          // If conversation has no messages, it's effectively a new one
          console.log('[AI Advisor] Empty conversation found, resetting ID');
          await aiService.clearSavedConversationId();
          setConversationId(null);
          setMessages([]);
          setIsLoading(false);
          return;
        }
        
        setConversationId(savedId);
        setMessages(messages);
      }
    } catch (error) {
      console.error('Failed to load chat history', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    Alert.alert(
      "New Conversation",
      "Are you sure you want to start a new conversation? This will clear the current chat history.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Start", 
          onPress: async () => {
            console.log('[AI Advisor] Starting a new conversation');
            setMessages([]);
            setConversationId(null);
            await aiService.clearSavedConversationId();
          }
        }
      ]
    );
  };

  const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

  const handlePromptPress = (prompt: string) => {
    setInputText(prompt);
  };

  const handleConfirmAction = (confirm: boolean, msgId: string) => {
    // Remove the confirmation message from UI after action is taken
    // OR we can keep it but disable buttons. 
    // The requirement says "when click send either approve or reject in the chat"
    // so I will send a message.
    const action = confirm ? 'approve' : 'reject';
    handleSend(action);
    
    // Disable the buttons by clearing the confirmations for this message
    setMessages(prev => prev.map(m => 
      m.id === msgId ? { ...m, confirmations: undefined } : m
    ));
  };

  const handleSend = async (overrideText?: string | any) => {
    // Check if overrideText is actually a string (not a GestureResponderEvent from onPress)
    const textToTrim = (typeof overrideText === 'string' ? overrideText : inputText) || '';
    const textToSend = textToTrim.trim();
    if (!textToSend || isTyping) return;

    if (!isAuthenticated) {
      Alert.alert(
          "Authentication Required",
          "You need to be logged in to chat with the AI advisor.",
          [{ text: "OK" }]
      );
      return;
    }

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    console.log('[AI Advisor] User message sent:', userMessage.content);
    const currentInput = textToSend;
    setInputText('');
    setIsTyping(true);

    // Track a generic loading bubble before the first real AI chunk or tool starts
    const loadingId = generateId();
    processingBubbleIdRef.current = loadingId;
    setMessages(prev => [...prev, {
      id: loadingId,
      role: 'tool_processing' as MessageRole,
      content: 'Thinking...',
      createdAt: new Date().toISOString(),
      isProcessing: true,
    }]);

    // Tracks the current assistant bubble receiving streamed text
    let currentAiResponseId = '';
    let accumulatedContent = '';

    try {
      const stream = await aiService.streamChat(
          currentInput,
          conversationId,
          (type, data) => {
            if (type === 'conversationId') {
              console.log('[AI Stream] Received conversationId:', data);
              setConversationId(data);
              aiService.saveConversationId(data);

            } else if (type === 'new_message_bubble') {
              // === Remove any existing processing bubble first ===
              if (processingBubbleIdRef.current) {
                setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
                processingBubbleIdRef.current = null;
              }

              // Reuse the current bubble if it exists and is empty, or create a new one
              if (!currentAiResponseId) {
                const aiResponseId = generateId();
                currentAiResponseId = aiResponseId;
                accumulatedContent = '';
                setCurrentAssistantMessageId(aiResponseId);
                setMessages(prev => [...prev, {
                  id: aiResponseId,
                  role: 'assistant',
                  content: '',
                  createdAt: new Date().toISOString(),
                }]);
              } else {
                 // We already have a bubble, just ensure it's empty or handle as needed
                 // If it's NOT empty, we might want a NEW bubble for a new thought
                 // But typically new_message_bubble means "start of a new block"
                 if (accumulatedContent !== '') {
                    const aiResponseId = generateId();
                    currentAiResponseId = aiResponseId;
                    accumulatedContent = '';
                    setCurrentAssistantMessageId(aiResponseId);
                    setMessages(prev => [...prev, {
                      id: aiResponseId,
                      role: 'assistant',
                      content: '',
                      createdAt: new Date().toISOString(),
                    }]);
                 }
              }

            } else if (type === 'message') {
              // === Remove any existing processing bubble first ===
              if (processingBubbleIdRef.current) {
                setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
                processingBubbleIdRef.current = null;
              }

              // If no bubble exists yet (e.g. greeting), create one
              if (!currentAiResponseId) {
                const aiResponseId = generateId();
                currentAiResponseId = aiResponseId;
                accumulatedContent = data;
                setCurrentAssistantMessageId(aiResponseId);
                setMessages(prev => [...prev, {
                  id: aiResponseId,
                  role: 'assistant',
                  content: data,
                  createdAt: new Date().toISOString(),
                }]);
              } else {
                accumulatedContent += data;
                setMessages(prev => prev.map(msg =>
                    msg.id === currentAiResponseId
                        ? { ...msg, content: accumulatedContent }
                        : msg
                ));
              }

            } else if (type === 'tool_use') {
              // === Show a processing bubble while tool runs ===
              // If we already have a processing bubble with the same content, ignore to avoid flickering
              if (processingBubbleIdRef.current) {
                // Since messages state might not be updated yet in this closure, 
                // we'll just check if we just sent a tool_use with same content.
                // But simpler: just replace it if it exists.
                setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
              }
              const processingId = generateId();
              processingBubbleIdRef.current = processingId;
              setMessages(prev => [...prev, {
                id: processingId,
                role: 'tool_processing' as MessageRole,
                content: data || 'Processing data...',
                createdAt: new Date().toISOString(),
                isProcessing: true,
              }]);
              // Reset so next new_message_bubble starts a fresh AI bubble
              currentAiResponseId = '';
              accumulatedContent = '';
              setCurrentAssistantMessageId(null); // Clear last assistant ID so it doesn't show loading dots

            } else if (type === 'confirmation') {
              // === Handle confirmation request ===
              // Remove any existing processing bubble
              if (processingBubbleIdRef.current) {
                setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
                processingBubbleIdRef.current = null;
              }

              const confirmationId = generateId();
              setMessages(prev => [...prev, {
                id: confirmationId,
                role: 'confirmation',
                content: 'Please confirm these actions:',
                createdAt: new Date().toISOString(),
                confirmations: data as ConfirmActionPayload[],
              }]);
              // Reset so next new_message_bubble starts a fresh AI bubble
              currentAiResponseId = '';
              accumulatedContent = '';
              setCurrentAssistantMessageId(null);

            } else if (type === 'error') {
              console.error('SSE Error:', data);
              
              let displayError = data;
              try {
                 const parsed = typeof data === 'string' ? JSON.parse(data) : data;
                 if (parsed.message) displayError = parsed.message;
              } catch(e) {}

              // Clean up any dangling processing bubble
              if (processingBubbleIdRef.current) {
                setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
                processingBubbleIdRef.current = null;
              }
              if (currentAiResponseId) {
                setMessages(prev => prev.map(msg =>
                    msg.id === currentAiResponseId
                        ? { ...msg, content: accumulatedContent + '\n\n⚠️ ' + displayError }
                        : msg
                ));
              }
            } else if (type === 'done' || type === 'completion') {
              // Explicit termination from server
              setIsTyping(false);
              setCurrentAssistantMessageId(null);
            }
          },
          (error) => {
            console.error('Streaming error', error);
          }
      );

      await stream.promise;
    } catch (error) {
      console.error('Failed to send message', error);
    } finally {
      // Always clean up any leftover processing bubble
      if (processingBubbleIdRef.current) {
        setMessages(prev => prev.filter(m => m.id !== processingBubbleIdRef.current));
        processingBubbleIdRef.current = null;
      }
      setIsTyping(false);
      setCurrentAssistantMessageId(null);
    }
  };

  const markdownStyles = {
    body: {
      color: textColor,
      fontSize: 14,
      lineHeight: 20,
    },
    paragraph: { marginBottom: 8 },
    bullet_list: { marginBottom: 8 },
    ordered_list: { marginBottom: 8 },
    heading1: { fontSize: 20, fontWeight: '700', marginVertical: 10, color: tintColor },
    heading2: { fontSize: 18, fontWeight: '600', marginVertical: 8, color: tintColor },
    heading3: { fontSize: 16, fontWeight: '600', marginVertical: 6, color: tintColor },
    code_inline: {
      backgroundColor: borderColor,
      paddingHorizontal: 4,
      borderRadius: 4,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      fontSize: 13,
    },
    code_block: {
      backgroundColor: borderColor,
      padding: 10,
      borderRadius: 8,
      marginVertical: 8,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      fontSize: 13,
    },
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isAi = item.role === 'assistant' || item.role === 'tool_processing' || item.role === 'confirmation';
    const isLastAssistant = item.id === currentAssistantMessageId;
    const isEmptyAssistant = item.role === 'assistant' && item.content.trim() === '';
    const isToolProcessing = item.role === 'tool_processing';
    const isConfirmation = item.role === 'confirmation';
    
    // An assistant bubble shows dots ONLY if it's the latest assistant bubble, 
    // it's empty, we're typing, AND we are NOT currently in a tool processing state.
    const isCurrentlyProcessingTool = messages.some(m => m.role === 'tool_processing');
    const isEmptyLoading = isEmptyAssistant && isTyping && isLastAssistant && !isCurrentlyProcessingTool;

    // Don't render empty assistant bubbles if they aren't the current typing bubble
    if (isEmptyAssistant && !isEmptyLoading) return null;

    return (
        <View style={[
          styles.messageContainer,
          isAi ? styles.aiMessageContainer : styles.userMessageContainer
        ]}>
          {isAi && (
            <View style={[styles.avatar, styles.aiAvatar, { backgroundColor: tintColor }]}>
              <Bot size={16} color="#fff" />
            </View>
          )}
          <View style={[styles.bubble, isAi
              ? { ...styles.aiBubble, backgroundColor: elevatedColor, borderColor: borderColor, borderWidth: 1 }
              : { ...styles.userBubble, backgroundColor: tintColor }
          ]}>
            {isToolProcessing ? (
                // Tool processing bubble — animated loading + label
                <ProcessingBubble color={secondaryTextColor} content={item.content} />
            ) : isConfirmation ? (
                <View>
                  <View style={styles.aiMessageHeader}>
                    <ShieldCheck size={14} color={tintColor} />
                    <ThemedText style={[styles.aiMessageLabel, { color: tintColor }]}>SECURITY VERIFICATION</ThemedText>
                  </View>
                  <ThemedText style={[styles.confirmationTitle, { color: textColor }]}>
                    {item.content}
                  </ThemedText>
                  {item.confirmations && (
                    <ConfirmationBlock 
                      confirmations={item.confirmations}
                      onConfirm={() => handleConfirmAction(true, item.id)}
                      onReject={() => handleConfirmAction(false, item.id)}
                      tintColor={tintColor}
                      borderColor={borderColor}
                      textColor={textColor}
                      secondaryTextColor={secondaryTextColor}
                    />
                  )}
                </View>
            ) : isEmptyLoading ? (
                // Empty assistant bubble waiting for first chunk
                <View style={styles.loadingDotsContainer}>
                  <LoadingDots color={secondaryTextColor} />
                </View>
            ) : isAi ? (
                <View>
                  <View style={styles.aiMessageHeader}>
                    <Cpu size={14} color={tintColor} />
                    <ThemedText style={[styles.aiMessageLabel, { color: tintColor }]}>AGENT RESPONSE</ThemedText>
                  </View>
                  <Markdown style={markdownStyles}>
                    {item.content.replaceAll('<br>', '\n')}
                  </Markdown>
                </View>
            ) : (
                <ThemedText style={styles.userText}>{item.content}</ThemedText>
            )}
          </View>
        </View>
    );
  };

  return (
      <ThemedView style={styles.container}>
        <GradientBackground />
        <Scanline />
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.content}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 90}
        >
            {messages.length === 0 && <AgentCore isTyping={isTyping} tintColor={tintColor} />}
            
            {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={tintColor} />
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={item => item.id}
                    contentContainerStyle={[styles.messageList, messages.length === 0 && { flexGrow: 1, justifyContent: 'flex-start' }]}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    ListEmptyComponent={
                      <View style={styles.emptyContainer}>
                        <TouchableOpacity 
                          style={[styles.quickActionButton, { borderColor: tintColor }]}
                          onPress={() => handleSend("Hey, how can I help you?")}
                        >
                          <Bot size={16} color={tintColor} />
                          <ThemedText style={[styles.quickActionText, { color: tintColor }]}>
                            Hey, how can I help you?
                          </ThemedText>
                        </TouchableOpacity>

                        <ThemedText style={styles.placeholderText}>
                          SYSTEM ONLINE
                        </ThemedText>
                        <ThemedText style={[styles.placeholderText, { fontSize: 14, marginTop: 8, marginBottom: 24 }]}>
                          I am your financial agent. How can I assist your operations today?
                        </ThemedText>
                        <View style={styles.promptsContainer}>
                          {predefinedPrompts.map((prompt, index) => (
                              <TouchableOpacity
                                  key={index}
                                  style={[styles.promptButton, { backgroundColor: elevatedColor, borderColor: borderColor, borderWidth: 1, opacity: isTyping ? 0.5 : 1 }]}
                                  onPress={() => handleSend(prompt)}
                                  disabled={isTyping}
                              >
                                <Zap size={14} color={tintColor} style={{ marginRight: 8 }} />
                                <ThemedText style={styles.promptText}>{prompt}</ThemedText>
                                <ArrowRight size={16} color={tintColor} />
                              </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    }
                />
            )}

            <View style={[styles.inputArea, { paddingBottom: Math.max(insets.bottom, 10) }]}>
              <TouchableOpacity
                  style={[styles.actionButton, { opacity: isTyping ? 0.5 : 1 }]}
                  onPress={handleNewChat}
                  disabled={isTyping}
              >
                <RefreshCcw size={22} color={tintColor} />
              </TouchableOpacity>
              <View style={[styles.textInputWrapper, { backgroundColor: elevatedColor, borderColor: borderColor, borderWidth: 1 }]}>
                <TextInput
                    style={[styles.input, { color: useThemeColor({}, 'text'), opacity: isTyping ? 0.7 : 1 }]}
                    placeholder="Initialize command..."
                    placeholderTextColor={secondaryTextColor}
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                    maxLength={500}
                    editable={!isTyping}
                />
              </View>
              <TouchableOpacity
                  style={[
                    styles.sendButton, 
                    { 
                      backgroundColor: tintColor, 
                      borderRadius: 20,
                      opacity: inputText.trim() && !isTyping ? 1 : 0.5 
                    }
                  ]}
                  onPress={() => handleSend()}
                  disabled={!inputText.trim() || isTyping}
              >
                <Send size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
      </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messageList: { padding: 20, paddingBottom: 30 },
  messageContainer: { flexDirection: 'row', marginBottom: 20, maxWidth: '90%', alignItems: 'flex-start' },
  userMessageContainer: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  aiMessageContainer: { alignSelf: 'flex-start' },
  avatar: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  aiAvatar: { backgroundColor: '#1a6b4a', marginRight: 8 },
  userAvatar: { backgroundColor: '#6B7A8D', marginLeft: 8 },
  bubble: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  aiBubble: { 
    borderTopLeftRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userBubble: { 
    borderTopRightRadius: 2,
  },
  userText: { fontSize: 15, lineHeight: 22, color: '#fff' },
  aiMessageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    paddingBottom: 4,
  },
  aiMessageLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  agentCoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    marginTop: 10,
  },
  agentCore: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 2,
  },
  agentCoreRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    zIndex: 1,
  },
  agentStatus: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    zIndex: 10,
  },
  processingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  processingText: {
    fontSize: 13,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  dotsRow: { flexDirection: 'row', alignItems: 'center', height: 20, width: 40, justifyContent: 'space-between' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  loadingDotsContainer: { paddingHorizontal: 5, paddingVertical: 5 },
  inputArea: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 10,
    alignItems: 'flex-end',
    width: '100%',
    backgroundColor: 'transparent',
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInputWrapper: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    maxHeight: 120,
    paddingTop: 8,
    paddingBottom: 8,
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  sendButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 40 },
  placeholderText: { fontSize: 24, fontFamily: Fonts.rounded, opacity: 0.6, textAlign: 'center', fontWeight: '600' },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmationBlock: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmationItem: {
    paddingVertical: 10,
  },
  confirmationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  confirmationAction: {
    fontSize: 14,
    fontWeight: '700',
    color: '#27AE60',
  },
  confirmationMetadata: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  confirmationFields: {
    gap: 4,
  },
  confirmationField: {
    flexDirection: 'row',
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    width: 80,
  },
  fieldValue: {
    fontSize: 13,
    flex: 1,
  },
  separator: {
    height: 1,
    width: '100%',
    marginVertical: 4,
  },
  confirmationButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmationTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 5,
  },
  promptsContainer: {
    width: '100%',
    gap: 10,
  },
  promptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  promptText: {
    fontSize: 15,
    fontFamily: Fonts.rounded,
    flex: 1,
    marginRight: 8,
  },
});