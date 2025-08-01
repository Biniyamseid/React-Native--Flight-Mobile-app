import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

export default function ExploreScreen() {
  const router = useRouter();

  const popularDestinations = [
    {
      id: 1,
      name: 'Paris',
      country: 'France',
      image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a',
      price: '$450',
      description: 'City of Light',
    },
    {
      id: 2,
      name: 'Tokyo',
      country: 'Japan',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf',
      price: '$720',
      description: 'Modern metropolis',
    },
    {
      id: 3,
      name: 'New York',
      country: 'USA',
      image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9',
      price: '$380',
      description: 'The Big Apple',
    },
    {
      id: 4,
      name: 'London',
      country: 'UK',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad',
      price: '$420',
      description: 'Royal heritage',
    },
  ];

  const travelDeals = [
    {
      id: 1,
      title: 'Flash Sale: Europe',
      subtitle: 'Up to 40% off flights to Europe',
      image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b',
      badge: 'Limited Time',
      color: '#ef4444',
    },
    {
      id: 2,
      title: 'Summer Getaway',
      subtitle: 'Beach destinations from $299',
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19',
      badge: 'Hot Deal',
      color: '#f59e0b',
    },
  ];

  const categories = [
    { icon: 'airplane', title: 'Flights', color: '#3b82f6' },
    { icon: 'bed', title: 'Hotels', color: '#10b981' },
    { icon: 'car', title: 'Car Rental', color: '#f59e0b' },
    { icon: 'train', title: 'Trains', color: '#8b5cf6' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Discover amazing destinations</Text>
        </View>

        {/* Search Categories */}
        <View style={styles.categoriesContainer}>
          {categories.map((category, index) => (
            <TouchableOpacity key={index} style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                <Ionicons name={category.icon as any} size={24} color="#ffffff" />
              </View>
              <Text style={styles.categoryTitle}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Travel Deals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Travel Deals</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {travelDeals.map((deal) => (
              <TouchableOpacity key={deal.id} style={styles.dealCard}>
                <Image source={{ uri: deal.image }} style={styles.dealImage} />
                <View style={styles.dealOverlay}>
                  <View style={[styles.dealBadge, { backgroundColor: deal.color }]}>
                    <Text style={styles.dealBadgeText}>{deal.badge}</Text>
                  </View>
                  <View style={styles.dealContent}>
                    <Text style={styles.dealTitle}>{deal.title}</Text>
                    <Text style={styles.dealSubtitle}>{deal.subtitle}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular Destinations</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.destinationsGrid}>
            {popularDestinations.map((destination) => (
              <TouchableOpacity 
                key={destination.id} 
                style={styles.destinationCard}
                onPress={() => {
                  // Navigate to destination details or search
                  router.push('/(tabs)');
                }}
              >
                <Image source={{ uri: destination.image }} style={styles.destinationImage} />
                <View style={styles.destinationOverlay}>
                  <View style={styles.destinationInfo}>
                    <Text style={styles.destinationName}>{destination.name}</Text>
                    <Text style={styles.destinationCountry}>{destination.country}</Text>
                    <Text style={styles.destinationDescription}>{destination.description}</Text>
                  </View>
                  <View style={styles.destinationPrice}>
                    <Text style={styles.priceText}>from</Text>
                    <Text style={styles.priceAmount}>{destination.price}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Travel Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Tips</Text>
          
          <View style={styles.tipsContainer}>
            <TouchableOpacity style={styles.tipItem}>
              <View style={styles.tipIcon}>
                <Ionicons name="document-text" size={20} color="#3b82f6" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Travel Documents</Text>
                <Text style={styles.tipSubtitle}>Check visa requirements</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.tipItem}>
              <View style={styles.tipIcon}>
                <Ionicons name="shield-checkmark" size={20} color="#10b981" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Travel Insurance</Text>
                <Text style={styles.tipSubtitle}>Protect your trip</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.tipItem}>
              <View style={styles.tipIcon}>
                <Ionicons name="medical" size={20} color="#ef4444" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Health & Safety</Text>
                <Text style={styles.tipSubtitle}>Travel health guidelines</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  categoryItem: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
  },
  dealCard: {
    width: 280,
    height: 160,
    marginLeft: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dealImage: {
    width: '100%',
    height: '100%',
  },
  dealOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 16,
    justifyContent: 'space-between',
  },
  dealBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dealBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  dealContent: {
    alignSelf: 'flex-start',
  },
  dealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  dealSubtitle: {
    fontSize: 14,
    color: '#e5e7eb',
  },
  destinationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  destinationCard: {
    width: cardWidth,
    height: 200,
    marginHorizontal: 8,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  destinationImage: {
    width: '100%',
    height: 120,
  },
  destinationOverlay: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  destinationInfo: {
    flex: 1,
  },
  destinationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  destinationCountry: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  destinationDescription: {
    fontSize: 12,
    color: '#9ca3af',
  },
  destinationPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 10,
    color: '#6b7280',
  },
  priceAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  tipsContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  tipSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
}); 