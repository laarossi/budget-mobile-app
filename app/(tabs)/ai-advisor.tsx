import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Platform } from 'react-native';
import { GiftedChat, Bubble, InputToolbar, Send, MessageText, IMessage } from 'react-native-gifted-chat';
import { Send as SendIcon } from 'lucide-react-native';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GradientBackground } from '@/components/gradient-background';

export default function AiAdvisorScreen() {
  const [messages, setMessages] = useState<IMessage[]>([]);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    setMessages([
      {
        _id: 1,
        text: "Hello! I'm your AI Advisor. How can I help you today?",
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'AI Advisor',
          avatar: 'https://placeimg.com/140/140/any',
        },
      },
    ]);
  }, []);

  const onSend = useCallback((newMessages: IMessage[] = []) => {
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, newMessages),
    );

    // Simple auto-reply for demo purposes
    setTimeout(() => {
      const botMessage: IMessage = {
        _id: Math.round(Math.random() * 1000000),
        text: "I'm processing your request. As a financial assistant, I can help you with budgeting, saving goals, and analyzing your expenses.",
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'AI Advisor',
        },
      };
      setMessages(previousMessages =>
        GiftedChat.append(previousMessages, [botMessage]),
      );
    }, 1000);
  }, []);

  const renderBubble = (props: any) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: tintColor,
            borderRadius: 15,
            padding: 2,
            marginRight: 15,
            maxWidth: '92%',
          },
          left: {
            backgroundColor: surfaceColor,
            borderRadius: 15,
            borderWidth: 1,
            borderColor: borderColor,
            padding: 2,
            marginLeft: 15,
            maxWidth: '92%',
          },
        }}
        textStyle={{
          right: {
            color: '#FFFFFF',
            fontFamily: Fonts.rounded,
          },
          left: {
            color: textColor,
            fontFamily: Fonts.rounded,
          },
        }}
      />
    );
  };

  const renderInputToolbar = (props: any) => {
    return (
      <InputToolbar
        {...props}
        containerStyle={{
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          marginHorizontal: 15,
          marginBottom: Platform.OS === 'ios' ? 10 : 15,
        }}
        primaryStyle={{
          backgroundColor: surfaceColor,
          borderRadius: 25,
          borderWidth: 1,
          borderColor: borderColor,
          alignItems: 'center',
          paddingHorizontal: 10,
        }}
      />
    );
  };

  const renderSend = (props: any) => {
    return (
      <Send {...props} containerStyle={styles.sendContainer}>
        <View style={[styles.sendButton, { backgroundColor: tintColor }]}>
          <SendIcon size={20} color="#FFFFFF" />
        </View>
      </Send>
    );
  };

  const renderMessageText = (props: any) => {
    return (
      <MessageText
        {...props}
        textStyle={{
          right: {
            color: '#FFFFFF',
            fontFamily: Fonts.rounded,
            fontSize: 15,
            lineHeight: 20,
          },
          left: {
            color: textColor,
            fontFamily: Fonts.rounded,
            fontSize: 15,
            lineHeight: 20,
          },
        }}
      />
    );
  };

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <ThemedText type="secondary" style={styles.subtitle}>
            Your smart financial assistant
          </ThemedText>
          <ThemedText type="title" style={styles.title}>
            AI Advisor
          </ThemedText>
        </View>

        <GiftedChat
          messages={messages}
          onSend={messages => onSend(messages)}
          user={{
            _id: 1,
          }}
          renderBubble={renderBubble}
          renderInputToolbar={renderInputToolbar}
          renderSend={renderSend}
          renderMessageText={renderMessageText}
          placeholder="Ask me anything..."
          alwaysShowSend
          scrollToBottom
          infiniteScroll
          textInputStyle={[styles.textInput, { color: textColor }]}
          messagesContainerStyle={{ paddingBottom: 20 }}
          renderAvatar={null}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  title: {
    fontSize: 28,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  textInput: {
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 20,
    marginTop: Platform.OS === 'ios' ? 0 : 0,
    paddingTop: Platform.OS === 'ios' ? 14 : 12,
    paddingBottom: Platform.OS === 'ios' ? 14 : 12,
    marginLeft: 10,
  },
  sendContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 2,
    height: 44,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
