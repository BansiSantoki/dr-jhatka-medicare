import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { resolveProfilePhone10 } from '../utils/profileUtils';

interface CartScreenProps {
  showBackButton?: boolean;
}

export const CartScreen: React.FC<CartScreenProps> = ({ showBackButton = true }) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    user,
    healthCard,
    cartItems,
    cartUniqueItemCount,
    appliedCoupon,
    couponDiscount,
    cartSubtotal,
    cartTotalAmount,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    setTabIndex,
    selectedCity,
    showToast,
  } = useApp();

  const [couponText, setCouponText] = useState('');

  const handleApplyCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    const ok = applyCoupon(code);
    if (ok) {
      setCouponText('');
      showToast(`Coupon ${code} applied!`, { backgroundColor: AppColors.primaryDark });
    } else {
      showToast('Invalid coupon. Try JHATKA50, JHATKA20, or WELCOME100', {
        backgroundColor: AppColors.error,
      });
    }
  };

  const onCheckout = () => {
    if (cartItems.length === 0) {
      showToast('Your cart is empty!');
      return;
    }
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const resolvedName =
      user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient';
    const resolvedPhone = resolveProfilePhone10(user, healthCard);
    const resolvedAddress = user.address || healthCard.address || `${selectedCity}, Uttar Pradesh`;
    navigation.navigate('Payment', {
      items: cartItems,
      totalAmount: cartTotalAmount,
      appointmentDate: tomorrow,
      appointmentTime: '10:00 AM',
      patientName: resolvedName,
      patientAge: String(user.age ?? healthCard.age ?? 28),
      patientGender: user.gender || healthCard.gender || 'Male',
      patientPhone: resolvedPhone,
      address: resolvedAddress,
      city: selectedCity,
    });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* AppBar */}
      <View style={styles.appBar}>
        {showBackButton && navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
          </TouchableOpacity>
        )}
        <Text style={styles.appBarTitle}>My Cart ({cartUniqueItemCount})</Text>
        {cartItems.length > 0 && (
          <TouchableOpacity onPress={clearCart} style={styles.clearCartBtn}>
            <Text style={styles.clearCartText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons name="shopping-cart" size={70} color={AppColors.textLight} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>
            Explore Dr Jhatka Medicare services and book home care
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setTabIndex(1);
              if (navigation.canGoBack()) {
                navigation.goBack();
              }
            }}
            style={styles.exploreBtn}
          >
            <MaterialIcons name="medical-services" size={18} color="#FFFFFF" />
            <Text style={styles.exploreBtnText}>Browse Services</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollPad}
          >
            {/* Cart Items List */}
            {cartItems.map((item) => {
              const unitPrice = item.selectedPackage
                ? item.selectedPackage.price
                : item.service.basePrice;
              return (
                <View key={item.id} style={styles.cartCard}>
                  <Image source={item.service.image} style={styles.itemThumb} resizeMode="cover" />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.service.name}</Text>
                    {item.selectedPackage && (
                      <Text style={styles.itemPkg}>{item.selectedPackage.title}</Text>
                    )}
                    <Text style={styles.itemPrice}>₹{Math.round(unitPrice * item.quantity)}</Text>
                  </View>

                  <View style={styles.itemRightCol}>
                    <TouchableOpacity
                      onPress={() => removeCartItem(item.id)}
                      accessibilityLabel={`Remove ${item.service.name}`}
                      style={styles.removeItemBtn}
                    >
                      <MaterialIcons name="delete-outline" size={18} color={AppColors.error} />
                    </TouchableOpacity>
                    <View style={styles.qtyControl}>
                      <TouchableOpacity
                        onPress={() => updateCartQuantity(item.id, item.quantity - 1)}
                        style={styles.qtyBtn}
                      >
                        <MaterialIcons name="remove" size={16} color={AppColors.primaryDark} />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <TouchableOpacity
                        onPress={() => updateCartQuantity(item.id, item.quantity + 1)}
                        style={styles.qtyBtn}
                      >
                        <MaterialIcons name="add" size={16} color={AppColors.primaryDark} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}

            <View style={{ height: 8 }} />

            {/* Apply Coupon Section */}
            <View style={styles.couponBox}>
              <MaterialIcons name="local-offer" size={20} color={AppColors.primaryDark} />
              <TextInput
                value={couponText}
                onChangeText={setCouponText}
                placeholder={
                  appliedCoupon ? `Applied: ${appliedCoupon}` : 'Apply Coupon (JHATKA50)'
                }
                placeholderTextColor={appliedCoupon ? AppColors.primaryDark : AppColors.textLight}
                style={[
                  styles.couponInput,
                  appliedCoupon ? { fontFamily: FontFamily.bold } : null,
                ]}
              />
              {appliedCoupon ? (
                <TouchableOpacity onPress={removeCoupon} style={styles.removeCouponBtn}>
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleApplyCode(couponText.trim() || 'JHATKA50')}
                  style={styles.applyCouponBtn}
                >
                  <Text style={styles.applyCouponText}>Apply</Text>
                </TouchableOpacity>
              )}
            </View>

            {!appliedCoupon && (
              <View style={styles.promoChipsRow}>
                {['JHATKA50', 'JHATKA20', 'WELCOME100'].map((code) => (
                  <TouchableOpacity
                    key={code}
                    onPress={() => handleApplyCode(code)}
                    style={styles.promoChip}
                  >
                    <Text style={styles.promoChipText}>{code}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Bill Details */}
            <View style={styles.billBox}>
              <Text style={styles.billTitle}>Price Summary</Text>

              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Subtotal</Text>
                <Text style={styles.billVal}>₹{Math.round(cartSubtotal)}</Text>
              </View>

              {couponDiscount > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billDiscountLabel}>Coupon Discount</Text>
                  <Text style={styles.billDiscountVal}>- ₹{Math.round(couponDiscount)}</Text>
                </View>
              )}

              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Service & Doorstep Visit</Text>
                <Text style={styles.billDiscountVal}>FREE</Text>
              </View>

              <View style={styles.billDivider} />

              <View style={styles.billRow}>
                <Text style={styles.billTotalLabel}>Total Amount</Text>
                <Text style={styles.billTotalVal}>₹{Math.round(cartTotalAmount)}</Text>
              </View>
            </View>
          </ScrollView>

          {/* Bottom Checkout Bar */}
          <View style={styles.bottomBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bottomTotalLabel}>Total Amount</Text>
              <Text style={styles.bottomTotalVal}>₹{Math.round(cartTotalAmount)}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.85} onPress={onCheckout} style={styles.checkoutBtn}>
              <Text style={styles.checkoutBtnText}>Checkout</Text>
            </TouchableOpacity>
          </View>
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
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
  },
  backBtn: {
    marginRight: 14,
    padding: 4,
  },
  appBarTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  clearCartBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clearCartText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.error,
  },
  exploreBtn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  exploreBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  itemRightCol: {
    alignItems: 'flex-end',
    gap: 8,
  },
  removeItemBtn: {
    padding: 4,
  },
  promoChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: -10,
    marginBottom: 16,
  },
  promoChip: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  promoChipText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
    marginTop: 16,
  },
  emptySub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 8,
  },
  scrollPad: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cartCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
    ...createShadow(AppColors.primaryDark, 0.04, 6, 2, 2),
  },
  itemThumb: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
  },
  itemInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  itemName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  itemPkg: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: FontFamily.extraBold,
    fontSize: 14,
    color: AppColors.primaryDark,
    marginTop: 4,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  qtyBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  qtyText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 13,
    color: AppColors.textDark,
    paddingHorizontal: 6,
  },
  couponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 18,
  },
  couponInput: {
    flex: 1,
    marginHorizontal: 10,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textDark,
  },
  removeCouponBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  removeCouponText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.error,
  },
  applyCouponBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  applyCouponText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  billBox: {
    padding: 16,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  billTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 10,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  billLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
  },
  billVal: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.textDark,
  },
  billDiscountLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.primaryDark,
  },
  billDiscountVal: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.primaryDark,
  },
  billDivider: {
    height: 1,
    backgroundColor: AppColors.mintBorder,
    marginVertical: 8,
  },
  billTotalLabel: {
    fontFamily: FontFamily.extraBold,
    fontSize: 15,
    color: AppColors.textDark,
  },
  billTotalVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: AppColors.primaryDark,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    ...createShadow('#000000', 0.06, 10, -3, 6),
  },
  bottomTotalLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  bottomTotalVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
    color: AppColors.primaryDark,
  },
  checkoutBtn: {
    width: 150,
    height: 50,
    borderRadius: 25,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
