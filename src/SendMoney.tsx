import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import React, { useState } from 'react';

export default function SendMoney() {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('50 500');
  const [payFees, setPayFees] = useState(true);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Envoyer à un nouveau numéro</Text>

        {/* Nom complet */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder=""
            placeholderTextColor="#999"
          />
        </View>

        {/* Numéro de téléphone */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Numéro de téléphone</Text>
          <View style={styles.phoneInputContainer}>
            <View style={styles.countryCodeContainer}>
              <View style={styles.flagContainer}>
                <View style={styles.flagOrange} />
                <View style={styles.flagGreen} />
              </View>
              <Text style={styles.countryCode}>225</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </View>
            <TextInput
              style={styles.phoneInput}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Exemple : 0123456789"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Montant */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Montant</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder=""
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        {/* Frais */}
        <View style={styles.feesContainer}>
          <Text style={styles.feesLabel}>
            Je paie les frais{' '}
            <Text style={styles.feesPercent}>(frais = 1%)</Text>
          </Text>
          
          <TouchableOpacity 
            style={styles.radioContainer}
            onPress={() => setPayFees(true)}
          >
            <View style={styles.radioOuter}>
              {payFees && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.radioLabel}>Oui</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.radioContainer}
            onPress={() => setPayFees(false)}
          >
            <View style={styles.radioOuter}>
              {!payFees && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.radioLabel}>Non</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 24,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    marginTop: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  flagContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  flagOrange: {
    width: 8,
    height: 16,
    backgroundColor: '#FF8C00',
  },
  flagGreen: {
    width: 8,
    height: 16,
    backgroundColor: '#009E60',
  },
  countryCode: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
    marginRight: 4,
  },
  dropdownIcon: {
    fontSize: 10,
    color: '#666',
  },
  phoneInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#000',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  amountText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFB800',
  },
  currency: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  feesContainer: {
    marginTop: 8,
  },
  feesLabel: {
    fontSize: 16,
    color: '#000',
    marginBottom: 16,
  },
  feesPercent: {
    color: '#FFB800',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFB800',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFB800',
  },
  radioLabel: {
    fontSize: 16,
    color: '#000',
  },
});