import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../contexts/AuthContext';
import flightService, { Airport, FlightSearchParams } from '../../services/flightService';

export default function FlightSearchScreen() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Search parameters
  const [originAirport, setOriginAirport] = useState<Airport | null>(null);
  const [destinationAirport, setDestinationAirport] = useState<Airport | null>(null);
  const [departureDate, setDepartureDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState<Date | null>(null);
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('round-trip');
  const [passengers, setPassengers] = useState({ adults: 1, children: 0, infants: 0 });
  const [cabinClass, setCabinClass] = useState<'economy' | 'premium_economy' | 'business' | 'first'>('economy');
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<'departure' | 'return' | null>(null);
  const [showAirportModal, setShowAirportModal] = useState<'origin' | 'destination' | null>(null);
  const [airportQuery, setAirportQuery] = useState('');
  const [airportResults, setAirportResults] = useState<Airport[]>([]);
  const [showPassengerModal, setShowPassengerModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);

  // Search airports
  const searchAirports = async (query: string) => {
    if (query.length < 2) {
      setAirportResults([]);
      return;
    }

    try {
      const results = await flightService.searchAirports(query);
      setAirportResults(results.slice(0, 10)); // Limit to 10 results
    } catch (error) {
      console.error('Airport search error:', error);
      setAirportResults([]);
    }
  };

  // Handle date change
  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(null);
    if (selectedDate) {
      if (showDatePicker === 'departure') {
        setDepartureDate(selectedDate);
        // If return date is before departure date, reset it
        if (returnDate && returnDate < selectedDate) {
          setReturnDate(null);
        }
      } else if (showDatePicker === 'return') {
        setReturnDate(selectedDate);
      }
    }
  };

  // Handle airport selection
  const selectAirport = (airport: Airport) => {
    if (showAirportModal === 'origin') {
      setOriginAirport(airport);
    } else if (showAirportModal === 'destination') {
      setDestinationAirport(airport);
    }
    setShowAirportModal(null);
    setAirportQuery('');
    setAirportResults([]);
  };

  // Swap airports
  const swapAirports = () => {
    const temp = originAirport;
    setOriginAirport(destinationAirport);
    setDestinationAirport(temp);
  };

  // Update passenger count
  const updatePassengers = (type: 'adults' | 'children' | 'infants', increment: boolean) => {
    setPassengers(prev => {
      const newCount = increment 
        ? prev[type] + 1 
        : Math.max(type === 'adults' ? 1 : 0, prev[type] - 1);
      
      return { ...prev, [type]: newCount };
    });
  };

  // Search flights
  const searchFlights = async () => {
    if (!originAirport || !destinationAirport) {
      Alert.alert('Missing Information', 'Please select both origin and destination airports.');
      return;
    }

    const searchParams: FlightSearchParams = {
      originSkyId: originAirport.skyId,
      destinationSkyId: destinationAirport.skyId,
      originEntityId: originAirport.entityId,
      destinationEntityId: destinationAirport.entityId,
      date: flightService.formatDateForAPI(departureDate),
      returnDate: tripType === 'round-trip' && returnDate 
        ? flightService.formatDateForAPI(returnDate) 
        : undefined,
      cabinClass,
      adults: passengers.adults,
      children: passengers.children,
      infants: passengers.infants,
    };

    setLoading(true);
    try {
      const results = await flightService.searchFlights(searchParams);
      
      // Navigate to results screen with search parameters and results
      router.push({
        pathname: '/flight-results',
        params: {
          searchParams: JSON.stringify(searchParams),
          results: JSON.stringify(results),
        },
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Search Failed',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Format passenger count for display
  const getPassengerText = () => {
    const total = passengers.adults + passengers.children + passengers.infants;
    return `${total} passenger${total > 1 ? 's' : ''}`;
  };

  // Popular destinations
  const popularDestinations = [
    { code: 'NYC', name: 'New York' },
    { code: 'LON', name: 'London' },
    { code: 'PAR', name: 'Paris' },
    { code: 'TOK', name: 'Tokyo' },
    { code: 'SYD', name: 'Sydney' },
    { code: 'DUB', name: 'Dubai' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Spinner visible={loading} textContent="Searching flights..." />
      
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {user?.displayName || 'Traveler'}!</Text>
          <Text style={styles.subtitle}>Where would you like to go?</Text>
        </View>

        {/* Trip Type Selector */}
        <View style={styles.tripTypeContainer}>
          <TouchableOpacity
            style={[styles.tripTypeButton, tripType === 'round-trip' && styles.tripTypeActive]}
            onPress={() => setTripType('round-trip')}
          >
            <Text style={[styles.tripTypeText, tripType === 'round-trip' && styles.tripTypeActiveText]}>
              Round Trip
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tripTypeButton, tripType === 'one-way' && styles.tripTypeActive]}
            onPress={() => setTripType('one-way')}
          >
            <Text style={[styles.tripTypeText, tripType === 'one-way' && styles.tripTypeActiveText]}>
              One Way
            </Text>
          </TouchableOpacity>
        </View>

        {/* Airport Selection */}
        <View style={styles.searchContainer}>
          <View style={styles.airportRow}>
            <TouchableOpacity
              style={styles.airportInput}
              onPress={() => setShowAirportModal('origin')}
            >
              <Ionicons name="airplane" size={20} color="#6b7280" />
              <View style={styles.airportInfo}>
                <Text style={styles.airportLabel}>From</Text>
                <Text style={styles.airportValue}>
                  {originAirport?.presentation.title || 'Select origin'}
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.swapButton} onPress={swapAirports}>
              <Ionicons name="swap-vertical" size={24} color="#3b82f6" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.airportInput}
              onPress={() => setShowAirportModal('destination')}
            >
              <Ionicons name="location" size={20} color="#6b7280" />
              <View style={styles.airportInfo}>
                <Text style={styles.airportLabel}>To</Text>
                <Text style={styles.airportValue}>
                  {destinationAirport?.presentation.title || 'Select destination'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Date Selection */}
          <View style={styles.dateRow}>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowDatePicker('departure')}
            >
              <Ionicons name="calendar" size={20} color="#6b7280" />
              <View>
                <Text style={styles.dateLabel}>Departure</Text>
                <Text style={styles.dateValue}>
                  {departureDate.toLocaleDateString()}
                </Text>
              </View>
            </TouchableOpacity>
            
            {tripType === 'round-trip' && (
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowDatePicker('return')}
              >
                <Ionicons name="calendar" size={20} color="#6b7280" />
                <View>
                  <Text style={styles.dateLabel}>Return</Text>
                  <Text style={styles.dateValue}>
                    {returnDate?.toLocaleDateString() || 'Select date'}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Passengers and Class */}
          <View style={styles.detailsRow}>
            <TouchableOpacity
              style={styles.detailInput}
              onPress={() => setShowPassengerModal(true)}
            >
              <Ionicons name="people" size={20} color="#6b7280" />
              <View>
                <Text style={styles.detailLabel}>Passengers</Text>
                <Text style={styles.detailValue}>{getPassengerText()}</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.detailInput}
              onPress={() => setShowClassModal(true)}
            >
              <Ionicons name="business" size={20} color="#6b7280" />
              <View>
                <Text style={styles.detailLabel}>Class</Text>
                <Text style={styles.detailValue}>
                  {cabinClass.charAt(0).toUpperCase() + cabinClass.slice(1).replace('_', ' ')}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Search Button */}
          <TouchableOpacity style={styles.searchButton} onPress={searchFlights}>
            <Text style={styles.searchButtonText}>Search Flights</Text>
            <Ionicons name="search" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Popular Destinations */}
        <View style={styles.popularContainer}>
          <Text style={styles.popularTitle}>Popular Destinations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularDestinations.map((dest, index) => (
              <TouchableOpacity key={index} style={styles.popularItem}>
                <Text style={styles.popularCode}>{dest.code}</Text>
                <Text style={styles.popularName}>{dest.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={showDatePicker === 'departure' ? departureDate : returnDate || new Date()}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={onDateChange}
        />
      )}

      {/* Airport Search Modal */}
      <Modal
        visible={!!showAirportModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Select {showAirportModal === 'origin' ? 'Origin' : 'Destination'}
            </Text>
            <TouchableOpacity onPress={() => setShowAirportModal(null)}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.searchInput}
            placeholder="Search airports..."
            value={airportQuery}
            onChangeText={(text) => {
              setAirportQuery(text);
              searchAirports(text);
            }}
            autoFocus
          />
          
          <FlatList
            data={airportResults}
            keyExtractor={(item) => item.skyId}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.airportItem}
                onPress={() => selectAirport(item)}
              >
                <Text style={styles.airportItemTitle}>{item.presentation.title}</Text>
                <Text style={styles.airportItemSubtitle}>{item.presentation.suggestionTitle}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Passenger Modal */}
      <Modal
        visible={showPassengerModal}
        animationType="slide"
        presentationStyle="formSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Passengers</Text>
            <TouchableOpacity onPress={() => setShowPassengerModal(false)}>
              <Text style={styles.doneButton}>Done</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.passengerContainer}>
            {/* Adults */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerType}>Adults</Text>
                <Text style={styles.passengerDesc}>12+ years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('adults', false)}
                >
                  <Ionicons name="remove" size={20} color="#3b82f6" />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{passengers.adults}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('adults', true)}
                >
                  <Ionicons name="add" size={20} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Children */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerType}>Children</Text>
                <Text style={styles.passengerDesc}>2-11 years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('children', false)}
                >
                  <Ionicons name="remove" size={20} color="#3b82f6" />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{passengers.children}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('children', true)}
                >
                  <Ionicons name="add" size={20} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Infants */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerType}>Infants</Text>
                <Text style={styles.passengerDesc}>Under 2 years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('infants', false)}
                >
                  <Ionicons name="remove" size={20} color="#3b82f6" />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{passengers.infants}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => updatePassengers('infants', true)}
                >
                  <Ionicons name="add" size={20} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Class Modal */}
      <Modal
        visible={showClassModal}
        animationType="slide"
        presentationStyle="formSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Cabin Class</Text>
            <TouchableOpacity onPress={() => setShowClassModal(false)}>
              <Text style={styles.doneButton}>Done</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.classContainer}>
            {[
              { value: 'economy' as const, label: 'Economy', desc: 'Standard seating' },
              { value: 'premium_economy' as const, label: 'Premium Economy', desc: 'Extra legroom' },
              { value: 'business' as const, label: 'Business', desc: 'Lie-flat seats' },
              { value: 'first' as const, label: 'First', desc: 'Luxury experience' },
            ].map((option) => (
              <TouchableOpacity
                key={option.value}
                style={styles.classOption}
                onPress={() => {
                  setCabinClass(option.value);
                  setShowClassModal(false);
                }}
              >
                <View>
                  <Text style={styles.classLabel}>{option.label}</Text>
                  <Text style={styles.classDesc}>{option.desc}</Text>
                </View>
                {cabinClass === option.value && (
                  <Ionicons name="checkmark" size={20} color="#3b82f6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  tripTypeContainer: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    padding: 4,
  },
  tripTypeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  tripTypeActive: {
    backgroundColor: '#ffffff',
  },
  tripTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tripTypeActiveText: {
    color: '#3b82f6',
  },
  searchContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  airportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  airportInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  airportInfo: {
    marginLeft: 12,
    flex: 1,
  },
  airportLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  airportValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  swapButton: {
    marginHorizontal: 12,
    padding: 8,
  },
  dateRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  dateInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  dateLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
    marginLeft: 12,
  },
  dateValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    marginLeft: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  detailInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
    marginLeft: 12,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    marginLeft: 12,
  },
  searchButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  popularContainer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
  },
  popularTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  popularItem: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginRight: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  popularCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  popularName: {
    fontSize: 12,
    color: '#6b7280',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  doneButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  searchInput: {
    marginHorizontal: 24,
    marginVertical: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    fontSize: 16,
    color: '#111827',
  },
  airportItem: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  airportItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  airportItemSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  passengerContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  passengerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  passengerType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  passengerDesc: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    minWidth: 24,
    textAlign: 'center',
  },
  classContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  classOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  classLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  classDesc: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
}); 