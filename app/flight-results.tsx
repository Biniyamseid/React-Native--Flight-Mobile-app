import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { FlightOffer, FlightSearchParams, FlightSearchResponse } from '../services/flightService';

interface FilterOptions {
  sortBy: 'price' | 'duration' | 'departure' | 'best';
  maxPrice?: number;
  stops: 'any' | 'nonstop' | 'oneStop';
  airlines: string[];
}

export default function FlightResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [searchParams, setSearchParams] = useState<FlightSearchParams | null>(null);
  const [results, setResults] = useState<FlightSearchResponse | null>(null);
  const [filteredFlights, setFilteredFlights] = useState<FlightOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    sortBy: 'best',
    stops: 'any',
    airlines: []
  });
  const [showFilters, setShowFilters] = useState(false);

  const applySortAndFilter = useCallback(() => {
    if (!results?.data?.itineraries) return;

    let filtered = [...results.data.itineraries];

    // Apply filters
    if (filters.stops !== 'any') {
      filtered = filtered.filter(flight => {
        const stopCount = flight.legs[0]?.stopCount || 0;
        if (filters.stops === 'nonstop') return stopCount === 0;
        if (filters.stops === 'oneStop') return stopCount === 1;
        return true;
      });
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(flight => flight.price.raw <= filters.maxPrice!);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price':
          return a.price.raw - b.price.raw;
        case 'duration':
          return (a.legs[0]?.durationInMinutes || 0) - (b.legs[0]?.durationInMinutes || 0);
        case 'departure':
          return new Date(a.legs[0]?.departure || 0).getTime() - new Date(b.legs[0]?.departure || 0).getTime();
        default: // 'best'
          return 0;
      }
    });

    setFilteredFlights(filtered);
  }, [results?.data?.itineraries, filters]);

  useEffect(() => {
    if (params.searchParams && params.results) {
      try {
        const parsedParams = JSON.parse(params.searchParams as string);
        const parsedResults = JSON.parse(params.results as string);
        
        setSearchParams(parsedParams);
        setResults(parsedResults);
        setFilteredFlights(parsedResults.data?.itineraries || []);
        setLoading(false);
      } catch (error) {
        console.error('Error parsing results:', error);
        setLoading(false);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load flight results',
        });
      }
    }
  }, [params.searchParams, params.results]); // Use specific properties, not the whole params object

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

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
      month: 'short',
      day: 'numeric'
    });
  };

  const getStopsText = (stopCount: number): string => {
    if (stopCount === 0) return 'Nonstop';
    if (stopCount === 1) return '1 stop';
    return `${stopCount} stops`;
  };

  const handleFlightSelect = (flight: FlightOffer) => {
    Alert.alert(
      'Select Flight',
      `Continue with ${flight.agents[0]?.name || 'this flight'} for ${flight.price.formatted}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            // Navigate to booking screen
            router.push({
              pathname: '/booking',
              params: {
                flightData: JSON.stringify(flight),
                searchParams: JSON.stringify(searchParams)
              }
            });
          }
        }
      ]
    );
  };

  useEffect(() => {
    if (results?.data?.itineraries) {
      applySortAndFilter();
    }
  }, [applySortAndFilter]); // Now we can safely depend on the memoized function

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Searching flights...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!results || !searchParams) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#ef4444" />
          <Text style={styles.errorText}>No flight results found</Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backIcon}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.routeText}>
            {searchParams.originSkyId} → {searchParams.destinationSkyId}
          </Text>
          <Text style={styles.dateText}>
            {formatDate(searchParams.date)}
            {searchParams.returnDate && ` - ${formatDate(searchParams.returnDate)}`}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="options" size={24} color="#3b82f6" />
        </TouchableOpacity>
      </View>

      {/* Quick Filters */}
      <View style={styles.quickFilters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['best', 'price', 'duration', 'departure'].map((sort) => (
            <TouchableOpacity
              key={sort}
              style={[
                styles.filterChip,
                filters.sortBy === sort && styles.filterChipActive
              ]}
              onPress={() => setFilters({...filters, sortBy: sort as any})}
            >
              <Text style={[
                styles.filterChipText,
                filters.sortBy === sort && styles.filterChipTextActive
              ]}>
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {filteredFlights.length} flights found
        </Text>
      </View>

      {/* Flight Results */}
      <ScrollView style={styles.flightList} showsVerticalScrollIndicator={false}>
        {filteredFlights.map((flight, index) => (
          <TouchableOpacity
            key={flight.id || index}
            style={styles.flightCard}
            onPress={() => handleFlightSelect(flight)}
          >
            {/* Price and Airline */}
            <View style={styles.flightHeader}>
              <View>
                <Text style={styles.airlineName}>
                  {flight.agents[0]?.name || 'Airline'}
                </Text>
                {flight.tags && flight.tags.length > 0 && (
                  <View style={styles.tagContainer}>
                    <Text style={styles.tag}>{flight.tags[0]}</Text>
                  </View>
                )}
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>{flight.price.formatted}</Text>
                <Text style={styles.pricePerPerson}>per person</Text>
              </View>
            </View>

            {/* Flight Details */}
            <View style={styles.flightDetails}>
              <View style={styles.timeSection}>
                <Text style={styles.time}>
                  {formatTime(flight.legs[0].departure)}
                </Text>
                <Text style={styles.airport}>
                  {flight.legs[0].origin.displayCode}
                </Text>
              </View>

              <View style={styles.routeSection}>
                <Text style={styles.duration}>
                  {formatDuration(flight.legs[0].durationInMinutes)}
                </Text>
                <View style={styles.routeLine}>
                  <View style={styles.routeDot} />
                  <View style={styles.line} />
                  <View style={styles.routeDot} />
                </View>
                <Text style={styles.stops}>
                  {getStopsText(flight.legs[0].stopCount)}
                </Text>
              </View>

              <View style={styles.timeSection}>
                <Text style={styles.time}>
                  {formatTime(flight.legs[0].arrival)}
                </Text>
                <Text style={styles.airport}>
                  {flight.legs[0].destination.displayCode}
                </Text>
              </View>
            </View>

            {/* Additional Info */}
            <View style={styles.additionalInfo}>
              <View style={styles.carrierInfo}>
                <Ionicons name="airplane" size={14} color="#6b7280" />
                <Text style={styles.carrierText}>
                  {flight.legs[0].carriers[0]?.name || 'Carrier'}
                </Text>
              </View>
              
              {!flight.isSelfTransfer && (
                <View style={styles.transferInfo}>
                  <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                  <Text style={styles.transferText}>Protected transfer</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}

        {filteredFlights.length === 0 && (
          <View style={styles.noResultsContainer}>
            <Ionicons name="airplane" size={48} color="#9ca3af" />
            <Text style={styles.noResultsText}>
              No flights match your filters
            </Text>
            <TouchableOpacity
              style={styles.clearFiltersButton}
              onPress={() => setFilters({
                sortBy: 'best',
                stops: 'any',
                airlines: []
              })}
            >
              <Text style={styles.clearFiltersText}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    color: '#ef4444',
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backIcon: {
    padding: 4,
  },
  headerContent: {
    flex: 1,
    marginLeft: 16,
  },
  routeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  filterButton: {
    padding: 4,
  },
  quickFilters: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  flightList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  flightCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    marginBottom: 16,
  },
  airlineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  tagContainer: {
    marginTop: 4,
  },
  tag: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '500',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  pricePerPerson: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  flightDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeSection: {
    alignItems: 'center',
    flex: 1,
  },
  time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  airport: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  routeSection: {
    alignItems: 'center',
    flex: 2,
    paddingHorizontal: 16,
  },
  duration: {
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
  stops: {
    fontSize: 12,
    color: '#6b7280',
  },
  additionalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  carrierInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  carrierText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 6,
  },
  transferInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transferText: {
    fontSize: 12,
    color: '#10b981',
    marginLeft: 6,
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
    textAlign: 'center',
  },
  clearFiltersButton: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  clearFiltersText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
}); 