import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { AppColors } from '../../constants/colors';
import { useCart } from '../../context/CartContext';

export const CartScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    items,
    updateQuantity,
    removeItem,
    couponCode,
    discountAmount,
    subtotal,
    totalAmount,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState<string>('JHATKA50');

  const handleApplyCoupon = () => {
    const success = applyCoupon(inputCoupon);
    if (!success) {
      Alert.alert('Invalid Coupon', 'Please enter a valid coupon code like JHATKA50');
    }
  };

  const handleProceedToPayment = () => {
    if (items.length === 0) {
      Alert.alert('Cart Empty', 'Please add services to your cart before proceeding.');
      return;
    }
    navigation.navigate('Payment', { totalAmount });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Cart ({items.length} Services)</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color={AppColors.textLight} />
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>Explore healthcare services and add them to your cart.</Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => (navigation as any).navigate('ServicesTab')}
          >
            <Text style={styles.exploreBtnText}>Browse Services</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Cart Items List */}
          {items.map(item => (
            <View key={item.id} style={styles.cartCard}>
              <Image source={item.service.image} style={styles.itemImage} resizeMode="cover" />
              <View style={styles.itemInfo}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.service.name}
                  </Text>
                  <TouchableOpacity onPress={() => removeItem(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                {item.selectedPackage && (
                  <Text style={styles.packageTitle}>{item.selectedPackage.title}</Text>
                )}

                <View style={styles.itemPriceRow}>
                  <Text style={styles.itemPrice}>₹{item.totalPrice.toLocaleString()}</Text>

                  {/* Quantity Controller */}
                  <View style={styles.qtyControl}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.id, -1)}
                    >
                      <Ionicons name="remove" size={16} color={AppColors.primaryDark} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.id, 1)}
                    >
                      <Ionicons name="add" size={16} color={AppColors.primaryDark} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          ))}

          {/* Add Another Service Button */}
          <TouchableOpacity
            style={styles.addMoreBtn}
            onPress={() => (navigation as any).navigate('ServicesTab')}
          >
            <Ionicons name="add-circle-outline" size={20} color={AppColors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.addMoreText}>+ Add Another Service</Text>
          </TouchableOpacity>

          {/* Coupon Section */}
          <View style={styles.couponContainer}>
            <View style={styles.couponInputRow}>
              <Ionicons name="pricetag-outline" size={20} color={AppColors.primary} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.couponInput}
                placeholder="Enter Coupon Code (e.g. JHATKA50)"
                placeholderTextColor={AppColors.textLight}
                value={inputCoupon}
                onChangeText={setInputCoupon}
                autoCapitalize="characters"
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>

            {discountAmount > 0 && (
              <View style={styles.appliedRow}>
                <Ionicons name="checkmark-circle" size={16} color={AppColors.success} />
                <Text style={styles.appliedText}>
                  Coupon '{couponCode}' applied! ₹{discountAmount} discount saved.
                </Text>
                <TouchableOpacity onPress={removeCoupon}>
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Price Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Bill Details</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cart Subtotal</Text>
              <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
            </View>

            {discountAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: AppColors.success }]}>Coupon Discount</Text>
                <Text style={[styles.summaryValue, { color: AppColors.success }]}>
                  -₹{discountAmount.toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Home Visit / Delivery</Text>
              <Text style={[styles.summaryValue, { color: AppColors.success }]}>FREE</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>₹{totalAmount.toLocaleString()}</Text>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Bottom Sticky Checkout Bar */}
      {items.length > 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomTotalLabel}>Total Amount</Text>
            <Text style={styles.bottomTotalValue}>₹{totalAmount.toLocaleString()}</Text>
          </View>
          <TouchableOpacity
            style={styles.proceedBtn}
            onPress={handleProceedToPayment}
            activeOpacity={0.85}
          >
            <Text style={styles.proceedBtnText}>Proceed to Payment →</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textDark,
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginBottom: 24,
  },
  exploreBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  exploreBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textDark,
    flex: 1,
    marginRight: 8,
  },
  packageTitle: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  itemPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  qtyBtn: {
    padding: 6,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
    paddingHorizontal: 8,
  },
  addMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7ED',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C7EBD4',
    paddingVertical: 12,
    marginBottom: 16,
  },
  addMoreText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  couponContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 16,
  },
  couponInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  couponInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  applyBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  applyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  appliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  appliedText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.success,
    flex: 1,
  },
  removeCouponText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EF4444',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: AppColors.textMedium,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bottomTotalLabel: {
    fontSize: 11,
    color: AppColors.textLight,
  },
  bottomTotalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  proceedBtn: {
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  proceedBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
