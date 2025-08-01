// Booking Service for Demo
// This simulates booking functionality without requiring complex Firebase setup

import { FlightOffer } from './flightService';

export interface BookingDetails {
  passengers: Passenger[];
  contactInfo: ContactInfo;
  specialRequests?: string;
}

export interface Passenger {
  id: string;
  type: 'adult' | 'child' | 'infant';
  title: 'Mr' | 'Mrs' | 'Ms' | 'Dr';
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber?: string;
  passportExpiry?: string;
  seatPreference?: string;
  mealPreference?: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  countryCode: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

export interface Booking {
  id: string;
  userId: string;
  bookingReference: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  flight: FlightOffer;
  bookingDetails: BookingDetails;
  totalPrice: number;
  currency: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
  bookingDate: Date;
  travelDate: string;
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
}

export interface BookingSearch {
  userId?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
}

class BookingService {
  // bookings storage (in-memory for demo)
  private mockBookings: Booking[] = [
    // Add some demo bookings
    {
      id: 'demo-booking-1',
      userId: 'user-123',
      bookingReference: 'FL8H2K9L',
      status: 'confirmed',
      flight: {
        id: 'demo-flight-1',
        price: { raw: 450, formatted: '$450' },
        agents: [{ id: 'agent-1', name: 'American Airlines', logoUrl: '', isCarrier: true }],
        legs: [{
          id: 'leg-1',
          origin: { id: 'JFK', entityId: 'JFK', name: 'JFK Airport', displayCode: 'JFK', city: 'New York', country: 'USA' },
          destination: { id: 'LHR', entityId: 'LHR', name: 'Heathrow Airport', displayCode: 'LHR', city: 'London', country: 'UK' },
          durationInMinutes: 420,
          stopCount: 0,
          isSmallestStops: true,
          departure: '2024-12-25T10:00:00',
          arrival: '2024-12-25T18:00:00',
          timeDeltaInDays: 0,
          carriers: [{ id: 'aa', logoUrl: '', name: 'American Airlines' }]
        }],
        isSelfTransfer: false,
        tags: ['Best'],
        deeplink: 'https://example.com'
      },
      bookingDetails: {
        passengers: [{
          id: 'p1',
          type: 'adult',
          title: 'Mr',
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-01-01',
          nationality: 'US'
        }],
        contactInfo: {
          email: 'john@example.com',
          phone: '+1234567890',
          countryCode: 'US'
        }
      },
      totalPrice: 450,
      currency: 'USD',
      paymentStatus: 'paid',
      bookingDate: new Date('2024-12-20'),
      travelDate: '2024-12-25',
      createdAt: new Date('2024-12-20'),
      updatedAt: new Date('2024-12-20')
    }
  ];

  // Generate booking reference
  private generateBookingReference(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `FL${result}`;
  }

  // Create a new booking (mock)
  async createBooking(
    userId: string,
    flight: FlightOffer,
    bookingDetails: BookingDetails,
    totalPrice: number,
    currency: string = 'USD'
  ): Promise<Booking> {
    try {
      const bookingId = `booking-${Date.now()}`;
      const bookingReference = this.generateBookingReference();
      
      const booking: Booking = {
        id: bookingId,
        userId,
        bookingReference,
        status: 'pending',
        flight,
        bookingDetails,
        totalPrice,
        currency,
        paymentStatus: 'pending',
        bookingDate: new Date(),
        travelDate: flight.legs[0].departure.split('T')[0],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Store in storage
      this.mockBookings.push(booking);
      console.log('Created booking:', booking.bookingReference);
      
      return booking;
    } catch (error: any) {
      console.error('Error creating booking:', error);
      throw new Error('Failed to create booking');
    }
  }

  // Get booking by ID (mock)
  async getBooking(bookingId: string): Promise<Booking | null> {
    try {
      const booking = this.mockBookings.find(b => b.id === bookingId);
      return booking || null;
    } catch (error: any) {
      console.error('Error getting booking:', error);
      return null;
    }
  }

  // Get booking by reference (mock)
  async getBookingByReference(bookingReference: string): Promise<Booking | null> {
    try {
      const booking = this.mockBookings.find(b => b.bookingReference === bookingReference);
      return booking || null;
    } catch (error: any) {
      console.error('Error getting booking by reference:', error);
      return null;
    }
  }

  // Get user bookings (mock)
  async getUserBookings(userId: string, options?: BookingSearch): Promise<Booking[]> {
    try {
      // For demo purposes, return demo bookings for any user
      let userBookings = [...this.mockBookings];

      if (options?.status) {
        userBookings = userBookings.filter(b => b.status === options.status);
      }

      if (options?.limit) {
        userBookings = userBookings.slice(0, options.limit);
      }

      // Sort by creation date (newest first)
      userBookings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return userBookings;
    } catch (error: any) {
      console.error('Error getting user bookings:', error);
      return [];
    }
  }

  // Update booking (mock)
  async updateBooking(bookingId: string, updates: Partial<Booking>): Promise<void> {
    try {
      const bookingIndex = this.mockBookings.findIndex(b => b.id === bookingId);
      if (bookingIndex !== -1) {
        this.mockBookings[bookingIndex] = {
          ...this.mockBookings[bookingIndex],
          ...updates,
          updatedAt: new Date()
        };
        console.log('Updated booking:', bookingId);
      }
    } catch (error: any) {
      console.error('Error updating booking:', error);
      throw new Error('Failed to update booking');
    }
  }

  // Update booking status (mock)
  async updateBookingStatus(bookingId: string, status: Booking['status']): Promise<void> {
    await this.updateBooking(bookingId, { status });
  }

  // Update payment status (mock)
  async updatePaymentStatus(bookingId: string, paymentStatus: Booking['paymentStatus'], paymentMethod?: string): Promise<void> {
    const updates: Partial<Booking> = { paymentStatus };
    if (paymentMethod) {
      updates.paymentMethod = paymentMethod;
    }
    await this.updateBooking(bookingId, updates);
  }

  // Cancel booking (mock)
  async cancelBooking(bookingId: string, reason?: string): Promise<void> {
    try {
      const updates: Partial<Booking> = {
        status: 'cancelled',
        paymentStatus: 'refunded'
      };
      
      if (reason) {
        updates.notes = reason;
      }

      await this.updateBooking(bookingId, updates);
      console.log('Cancelled booking:', bookingId);
    } catch (error: any) {
      console.error('Error cancelling booking:', error);
      throw new Error('Failed to cancel booking');
    }
  }

  // Delete booking (mock)
  async deleteBooking(bookingId: string): Promise<void> {
    try {
      const bookingIndex = this.mockBookings.findIndex(b => b.id === bookingId);
      if (bookingIndex !== -1) {
        this.mockBookings.splice(bookingIndex, 1);
        console.log('Deleted booking:', bookingId);
      }
    } catch (error: any) {
      console.error('Error deleting booking:', error);
      throw new Error('Failed to delete booking');
    }
  }

  // Get booking statistics for user (mock)
  async getUserBookingStats(userId: string): Promise<{
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    totalSpent: number;
  }> {
    try {
      const bookings = await this.getUserBookings(userId);
      
      const stats = {
        total: bookings.length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        pending: bookings.filter(b => b.status === 'pending').length,
        cancelled: bookings.filter(b => b.status === 'cancelled').length,
        totalSpent: bookings
          .filter(b => b.paymentStatus === 'paid')
          .reduce((sum, b) => sum + b.totalPrice, 0)
      };

      return stats;
    } catch (error: any) {
      console.error('Error getting booking stats:', error);
      return {
        total: 0,
        confirmed: 0,
        pending: 0,
        cancelled: 0,
        totalSpent: 0
      };
    }
  }

  // Format booking for display
  formatBookingDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Check if booking can be cancelled
  canCancelBooking(booking: Booking): boolean {
    const travelDate = new Date(booking.travelDate);
    const now = new Date();
    const hoursUntilTravel = (travelDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    // Can cancel if more than 24 hours before travel and status is pending or confirmed
    return hoursUntilTravel > 24 && ['pending', 'confirmed'].includes(booking.status);
  }
}

export default new BookingService(); 