import React, {useEffect} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Calendar} from 'react-native-calendars';
import BackBlack from '../../assets/Booking/BackBlack.svg';

const CalendarComponent = ({onDateSelect, selectedDate, setSelectedDate}) => {
  const today = new Date()?.toISOString()?.split('T')[0];

  useEffect(() => {
    console.log('today', today);
    console.log('selectedDate', selectedDate);
  }, [today, selectedDate]);

  // ================
  // const markedDates = selectedDate
  //   ? {
  //       [selectedDate]: {
  //         selected: true,
  //         selectedColor: '#FFA14A',
  //         disableTouchEvent: false,
  //       },
  //       [today]: {
  //         customStyles: {
  //           container: {
  //             backgroundColor: 'transparent',
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             width: 40,
  //             height: 40,
  //             borderRadius: 100,
  //           },
  //           text: {
  //             color: '#2d4150', // Normal text color
  //             fontFamily: 'Inter_24pt-SemiBold',
  //           },
  //         },
  //       },
  //     }
  //   : {};

  const markedDates = {
    ...(selectedDate && {
      [selectedDate]: {
        selected: true,
        selectedColor: '#FFA14A',
        disableTouchEvent: false,
      },
    }),
    [today]: {
      customStyles: {
        container: {
          backgroundColor: selectedDate === today ? '#FFA14A' : 'transparent',
          color: '#fff',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 100,
        },
        text: {
          color: selectedDate === today ? '#FFF' : '#2d4150',
          fontFamily: 'Inter_24pt-SemiBold',
        },
      },
    },
  };

  const onDayPress = day => {
    setSelectedDate(day.dateString);
    onDateSelect(day.dateString);
  };

  return (
    <View style={styles.container}>
      <Calendar
        current={today}
        minDate={today}
        markedDates={markedDates}
        onDayPress={onDayPress}
        enableSwipeMonths={true}
        hideExtraDays={true}
        markingType={'custom'}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#b6b6b6',
          selectedDayBackgroundColor: '#FFA14A',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#000000',
          todayBackgroundColor:
            selectedDate === today ? '#FFA14A' : 'transparent',
          dayTextColor: '#2d4150',
          textDisabledColor: '#7E8492',
          monthTextColor: '#000000',
          textMonthFontSize: 16,
          textDayFontSize: 14,
          textDayHeaderFontSize: 14,
          'stylesheet.calendar.header': {
            dayHeader: {
              color: '#767676',
            },
            header: {
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingLeft: 10,
              paddingRight: 10,
              marginTop: 10,
              alignItems: 'center',
              // backgroundColor: 'red',
            },
            monthText: {
              fontSize: 16,
              color: '#000000',
              // backgroundColor: 'red',
              fontFamily: 'Inter_24pt-SemiBold',
            },
          },
          'stylesheet.day.basic': {
            base: {
              width: 32,
              height: 32,
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 100,
              overflow: 'hidden',
            },
            text: {
              fontSize: 14,
              marginTop: 5,
              fontFamily: 'Inter_24pt-SemiBold',
            },
          },
          'stylesheet.calendar.main': {
            week: {
              marginTop: 4,
              marginBottom: 4,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
            },
          },
        }}
        renderArrow={direction => (
          <Text style={styles.arrow}>
            {direction === 'left' ? (
              <BackBlack width={13} height={13} />
            ) : (
              <View style={{transform: [{rotateY: '180deg'}]}}>
                <BackBlack width={13} height={13} />
              </View>
            )}
          </Text>
        )}
        renderHeader={date => {
          const month = date.toString('MMMM yyyy');
          return <Text style={styles.monthText}>{month}</Text>;
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderColor: '#EDEDED',
    borderWidth: 1,
    borderRadius: 12,
    padding: 0,
    marginBottom: 15,
    marginTop: 10,
  },
  arrow: {
    fontSize: 24,
    color: '#000000',
    padding: 10,
  },
  monthText: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-Medium',
    color: '#000000',
  },
});

export default CalendarComponent;
