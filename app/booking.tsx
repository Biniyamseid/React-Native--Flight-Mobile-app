import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { FlightOffer, FlightSearchParams } from '../services/flightService';

export default function BookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  
  const [flightData, setFlightData] = useState<FlightOffer | null>(null);
  const [searchParams, setSearchParams] = useState<FlightSearchParams | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.flightData && params.searchParams) {
      try {
        const parsedFlight = JSON.parse(params.flightData as string);
        const parsedSearch = JSON.parse(params.searchParams as string);
        
        setFlightData(parsedFlight);
        setSearchParams(parsedSearch);
        setLoading(false);
      } catch (error) {
        console.error('Error parsing booking data:', error);
        setLoading(false);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load booking details',
        });
      }
    }
  }, [params.flightData, params.searchParams]);

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getStopsText = (stopCount: number): string => {
    if (stopCount === 0) return 'Nonstop';
    if (stopCount === 1) return '1 stop';
    return `${stopCount} stops`;
  };

  const handleContinueBooking = () => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to continue with your booking.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In',
            onPress: () => router.push('/(auth)/sign-in')
          }
        ]
      );
      return;
    }

    // For demo purposes, show a success message
    Alert.alert(
      'Booking Demo',
      'This is a demo app. In a real app, this would continue to passenger details and payment.',
      [
        {
          text: 'OK',
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'Demo Booking Created!',
              text2: 'Check My Trips to see your bookings',
            });
            router.push('/(tabs)/bookings');
          }
        }
      ]
    );
  };

  if (loading || !flightData || !searchParams) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const leg = flightData.legs[0];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review & Book</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Flight Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Flight Details</Text>
          
          <View style={styles.flightCard}>
            {/* Airline and Price */}
            <View style={styles.flightHeader}>
              <View>
                <Text style={styles.airlineName}>
                  {flightData.agents[0]?.name || 'Airline'}
                </Text>
                <Text style={styles.flightNumber}>
                  {leg.carriers[0]?.name || 'Flight'}
                </Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.totalPrice}>{flightData.price.formatted}</Text>
                <Text style={styles.priceLabel}>Total</Text>
              </View>
            </View>

            {/* Route */}
            <View style={styles.routeContainer}>
              <View style={styles.routePoint}>
                <Text style={styles.routeTime}>{formatTime(leg.departure)}</Text>
                <Text style={styles.routeAirport}>{leg.origin.displayCode}</Text>
                <Text style={styles.routeCity}>{leg.origin.city}</Text>
              </View>

              <View style={styles.routeMiddle}>
                <Text style={styles.routeDuration}>
                  {formatDuration(leg.durationInMinutes)}
                </Text>
                <View style={styles.routeLine}>
                  <View style={styles.routeDot} />
                  <View style={styles.line} />
                  <Ionicons name="airplane" size={16} color="#3b82f6" />
                  <View style={styles.line} />
                  <View style={styles.routeDot} />
                </View>
                <Text style={styles.routeStops}>
                  {getStopsText(leg.stopCount)}
                </Text>
              </View>

              <View style={styles.routePoint}>
                <Text style={styles.routeTime}>{formatTime(leg.arrival)}</Text>
                <Text style={styles.routeAirport}>{leg.destination.displayCode}</Text>
                <Text style={styles.routeCity}>{leg.destination.city}</Text>
              </View>
            </View>

            {/* Date */}
            <View style={styles.dateContainer}>
              <Ionicons name="calendar" size={16} color="#6b7280" />
              <Text style={styles.dateText}>{formatDate(leg.departure)}</Text>
            </View>
          </View>
        </View>

        {/* Passenger Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Passengers</Text>
          <View style={styles.passengerCard}>
            <Text style={styles.passengerCount}>
              {searchParams.adults} Adult{searchParams.adults > 1 ? 's' : ''}
              {searchParams.children > 0 && `, ${searchParams.children} Child${searchParams.children > 1 ? 'ren' : ''}`}
              {searchParams.infants > 0 && `, ${searchParams.infants} Infant${searchParams.infants > 1 ? 's' : ''}`}
            </Text>
            <Text style={styles.cabinClass}>
              {searchParams.cabinClass.charAt(0).toUpperCase() + searchParams.cabinClass.slice(1)} Class
            </Text>
          </View>
        </View>

        {/* Booking Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Options</Text>
          
          <View style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Ionicons name="shield-checkmark" size={20} color="#10b981" />
              <Text style={styles.optionTitle}>Free Cancellation</Text>
            </View>
            <Text style={styles.optionDescription}>
              Cancel for free up to 24 hours before departure
            </Text>
          </View>

          <View style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Ionicons name="swap-horizontal" size={20} color="#3b82f6" />
              <Text style={styles.optionTitle}>Change Flight</Text>
            </View>
            <Text style={styles.optionDescription}>
              Change your flight for a fee starting from $50
            </Text>
          </View>

          <View style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Ionicons name="bag" size={20} color="#f59e0b" />
              <Text style={styles.optionTitle}>Baggage Policy</Text>
            </View>
            <Text style={styles.optionDescription}>
              1 carry-on bag included. Check baggage fees may apply.
            </Text>
          </View>
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          
          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Base Fare ({searchParams.adults} passenger{searchParams.adults > 1 ? 's' : ''})</Text>
              <Text style={styles.priceValue}>{flightData.price.formatted}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Taxes & Fees</Text>
              <Text style={styles.priceValue}>Included</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{flightData.price.formatted}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomSection}>
        <View style={styles.priceInfo}>
          <Text style={styles.bottomPrice}>{flightData.price.formatted}</Text>
          <Text style={styles.bottomPriceLabel}>Total for {searchParams.adults + (searchParams.children || 0)} passenger{(searchParams.adults + (searchParams.children || 0)) > 1 ? 's' : ''}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.bookButton}
          onPress={handleContinueBooking}
        >
          <Text style={styles.bookButtonText}>Continue Booking</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  flightCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  flightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  airlineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  flightNumber: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  priceLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  routePoint: {
    flex: 1,
    alignItems: 'center',
  },
  routeTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  routeAirport: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3b82f6',
    marginTop: 4,
  },
  routeCity: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  routeMiddle: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  routeDuration: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  routeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  routeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3b82f6',
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: '#d1d5db',
    marginHorizontal: 8,
  },
  routeStops: {
    fontSize: 12,
    color: '#6b7280',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  passengerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  passengerCount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  cabinClass: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  optionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginLeft: 12,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  priceBreakdown: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  priceValue: {
    fontSize: 14,
    color: '#111827',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  bottomSection: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  priceInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  bottomPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  bottomPriceLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  bookButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
}); 