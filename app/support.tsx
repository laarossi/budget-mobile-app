import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View, TextInput, Linking, Platform } from 'react-native';
import { ChevronDown, ChevronUp, Mail, MessageSquare, Send } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [expanded, setExpanded] = useState(false);
  const tintColor = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  return (
    <View style={[styles.faqItem, { borderBottomColor: border }]}>
      <TouchableOpacity 
        style={styles.faqHeader} 
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <ThemedText style={styles.faqQuestion}>{question}</ThemedText>
        {expanded ? (
          <ChevronUp size={20} color={tintColor} />
        ) : (
          <ChevronDown size={20} color={textSecondary} />
        )}
      </TouchableOpacity>
      {expanded && (
        <View style={styles.faqAnswerContainer}>
          <ThemedText style={styles.faqAnswer}>{answer}</ThemedText>
        </View>
      )}
    </View>
  );
}

const FAQS = [
  {
    question: "How do I create a new budget?",
    answer: "Go to the 'Add' tab in the bottom menu. You can then select 'Budget' and follow the instructions to set up your monthly limits for different categories."
  },
  {
    question: "Can I sync my bank account?",
    answer: "Currently, we support manual transaction entry to give you full control over your data and privacy. We are exploring bank sync features for future updates."
  },
  {
    question: "How do I export my data?",
    answer: "You can export your transaction history from the 'History' tab. Tap the export icon at the top right to download a CSV file of your data."
  },
  {
    question: "Is my data secure?",
    answer: "Yes, your data is stored securely on your device and encrypted when synced with our cloud services. We never share your financial information with third parties."
  },
  {
    question: "How do I cancel my premium subscription?",
    answer: "Subscription management is handled through your device's app store settings (App Store for iOS or Google Play Store for Android)."
  }
];

export default function SupportScreen() {
  const tintColor = useThemeColor({}, 'tint');
  const surfaceColor = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const inputText = useThemeColor({}, 'text');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendEmail = () => {
    if (!name || !email || !message) {
      alert('Please fill in all fields');
      return;
    }

    const subject = `Support Request from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    const mailtoUrl = `mailto:support@budgetapp.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.canOpenURL(mailtoUrl).then(supported => {
      if (supported) {
        Linking.openURL(mailtoUrl);
      } else {
        alert('Email app not available');
      }
    });
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Frequently Asked Questions</ThemedText>
          <View style={[styles.card, { backgroundColor: surfaceColor }]}>
            {FAQS.map((faq, index) => (
              <FAQItem key={index} question={faq.question} answer={faq.answer} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.talkToSomeoneHeader}>
            <MessageSquare size={24} color={tintColor} style={{ marginRight: 10 }} />
            <ThemedText style={styles.sectionTitle}>Talk to Someone</ThemedText>
          </View>
          <ThemedText style={styles.sectionSubtitle}>
            Can't find what you're looking for? Send us a message and we'll get back to you as soon as possible.
          </ThemedText>
          
          <View style={[styles.formCard, { backgroundColor: surfaceColor }]}>
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Name</ThemedText>
              <TextInput 
                style={[styles.input, { color: inputText, borderColor: border }]} 
                placeholder="Your Name"
                placeholderTextColor={textSecondary}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Email Address</ThemedText>
              <TextInput 
                style={[styles.input, { color: inputText, borderColor: border }]} 
                placeholder="your@email.com"
                placeholderTextColor={textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Message</ThemedText>
              <TextInput 
                style={[styles.textArea, { color: inputText, borderColor: border }]} 
                placeholder="How can we help you?"
                placeholderTextColor={textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
              />
            </View>

            <TouchableOpacity 
              style={[styles.sendButton, { backgroundColor: tintColor }]}
              onPress={handleSendEmail}
              disabled={sending}
            >
              <Send size={20} color="#FFF" style={{ marginRight: 8 }} />
              <ThemedText style={styles.sendButtonText}>Send Message</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.footer}>
          <ThemedText style={styles.footerText}>Average response time: &lt; 24 hours</ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    marginBottom: 15,
  },
  sectionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
    opacity: 0.8,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  faqItem: {
    borderBottomWidth: 1,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    paddingRight: 10,
  },
  faqAnswerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  talkToSomeoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  formCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 15,
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingTop: 15,
    fontSize: 15,
  },
  sendButton: {
    flexDirection: 'row',
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  sendButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    marginTop: 10,
  },
  footerText: {
    fontSize: 13,
    opacity: 0.5,
  },
});
