import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { usePeriod } from '@/context/PeriodContext';

interface MonthSelectorProps {
  month?: number;
  year?: number;
  onChange?: (month: number, year: number) => void;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export function MonthSelector({ month: propMonth, year: propYear, onChange }: MonthSelectorProps) {
  const { currentMonth, currentYear, setPeriod } = usePeriod();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [containerWidth, setContainerWidth] = React.useState(Dimensions.get('window').width);

  const selectedMonth = propMonth || currentMonth;
  const selectedYear = propYear || currentYear;

  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  // Generate 36 months: last year, current year, and next year
  const years = [selectedYear - 1, selectedYear, selectedYear + 1];
  const items: { month: number, year: number }[] = [];
  
  years.forEach(year => {
    for (let m = 1; m <= 12; m++) {
      items.push({ month: m, year });
    }
  });

  const handleSelect = (m: number, y: number) => {
    if (onChange) {
      onChange(m, y);
    } else {
      setPeriod(m, y);
    }
  };

  const itemWidth = 75;
  const gap = 10;
  const totalItemWidth = itemWidth + gap;

  useEffect(() => {
    // Scroll to selected month on mount or when selection changes
    const selectedIndex = items.findIndex(item => item.month === selectedMonth && item.year === selectedYear);
    if (selectedIndex !== -1 && scrollViewRef.current) {
      const scrollPosition = selectedIndex * totalItemWidth;
      
      scrollViewRef.current?.scrollTo({
        x: scrollPosition,
        animated: true,
      });
    }
  }, [selectedMonth, selectedYear, containerWidth]);

  return (
    <View 
      style={[styles.container, { backgroundColor: tintColor }]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Decorative background circle */}
      <View style={styles.decorativeCircle} />
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: containerWidth / 2 - itemWidth / 2 }
        ]}
        snapToInterval={totalItemWidth}
        snapToAlignment="center"
        decelerationRate="fast"
      >
        {items.map((item, index) => {
          const isSelected = item.month === selectedMonth && item.year === selectedYear;
          return (
            <TouchableOpacity
              key={`${item.year}-${item.month}`}
              onPress={() => handleSelect(item.month, item.year)}
              style={[
                styles.monthBlock,
                isSelected 
                  ? { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 } 
                  : { backgroundColor: 'rgba(255,255,255,0.1)' }
              ]}
            >
              <ThemedText 
                style={[
                  styles.monthText, 
                  isSelected ? { color: tintColor } : { color: '#FFFFFF', opacity: 0.8 }
                ]}
              >
                {MONTHS[item.month - 1]}
              </ThemedText>
              <ThemedText 
                style={[
                  styles.yearText, 
                  isSelected ? { color: tintColor, opacity: 0.6 } : { color: 'rgba(255,255,255,0.6)' }
                ]}
              >
                {item.year}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 12,
    paddingTop: 10,
    overflow: 'hidden',
  },
  decorativeCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    bottom: -30,
    left: -20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  scrollContent: {
    gap: 10,
  },
  monthBlock: {
    width: 75,
    height: 55,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  yearText: {
    fontSize: 11,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginTop: -2,
  },
});
