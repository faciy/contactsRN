import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Animated,
    PermissionsAndroid,
    Platform,
    Alert,
    Linking,
  } from 'react-native';
  import React, {useState, useRef, useEffect} from 'react';
  import Contacts from 'react-native-contacts';
  
  interface Contact {
    name: string;
    phone: string;
    avatar?: string;
  }
  
  export default function Transfert() {
    const [searchQuery, setSearchQuery] = useState('');
    const [favoriteContacts, setFavoriteContacts] = useState<Contact[]>([]);
    const [allContacts, setAllContacts] = useState<Contact[]>([]);
    const [userPhoneNumber, setUserPhoneNumber] = useState<string>('');
    console.log('userPhoneNumber', userPhoneNumber);
    
    const [permissionStatus, setPermissionStatus] = useState<'checking' | 'granted' | 'denied'>('checking');
    const [isLoading, setIsLoading] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
  
    useEffect(() => {
      requestContactsPermission();
    }, []);
  
    const requestContactsPermission = async () => {
      setIsLoading(true);
      try {
        if (Platform.OS === 'android') {
          await requestAndroidPermission();
        } else {
          await requestIOSPermission();
        }
      } catch (err) {
        console.warn('Erreur lors de la demande de permission:', err);
        setPermissionStatus('denied');
        Alert.alert('Erreur', 'Une erreur est survenue lors de la demande de permission.');
      } finally {
        setIsLoading(false);
      }
    };
  
    const requestAndroidPermission = async () => {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          {
            title: 'Permission de contacts',
            message:
              'Cette application a besoin d\'accéder à vos contacts pour vous permettre de sélectionner un destinataire.',
            buttonNeutral: 'Demander plus tard',
            buttonNegative: 'Annuler',
            buttonPositive: 'Autoriser',
          },
        );
  
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Permission accordée');
          setPermissionStatus('granted');
          await loadContacts();
        } else {
          console.log('Permission refusée');
          setPermissionStatus('denied');
          showPermissionDeniedAlert();
        }
      } catch (err) {
        console.warn('Erreur permission Android:', err);
        setPermissionStatus('denied');
      }
    };
  
    const requestIOSPermission = async () => {
      try {
        // Sur iOS, on demande directement la permission
        Contacts.requestPermission().then(permission => {
          console.log('iOS permission result:', permission);
          
          if (permission === 'authorized') {
            setPermissionStatus('granted');
            loadContacts();
          } else {
            setPermissionStatus('denied');
            showPermissionDeniedAlert();
          }
        }).catch(err => {
          console.warn('Erreur permission iOS:', err);
          setPermissionStatus('denied');
        });
      } catch (err) {
        console.warn('Erreur permission iOS:', err);
        setPermissionStatus('denied');
      }
    };
  
    const showPermissionDeniedAlert = () => {
      Alert.alert(
        'Permission refusée',
        'Pour utiliser cette fonctionnalité, vous devez autoriser l\'accès aux contacts dans les paramètres de votre appareil.',
        [
          {text: 'Annuler', style: 'cancel'},
          {
            text: 'Ouvrir les paramètres',
            onPress: () => {
              if (Platform.OS === 'ios') {
                Linking.openURL('app-settings:');
              } else {
                Linking.openSettings();
              }
            },
          },
        ],
      );
    };
  
    const loadContacts = async () => {
      try {
        console.log('Chargement des contacts...');
        const contacts = await Contacts.getAll();
        console.log(`${contacts.length} contacts trouvés`);
        
        // Transformer les contacts en format simplifié
        const formattedContacts: Contact[] = contacts
          .filter(contact => contact.phoneNumbers && contact.phoneNumbers.length > 0)
          .map(contact => ({
            name: contact.displayName || contact.givenName || 'Sans nom',
            phone: contact.phoneNumbers[0].number,
            avatar: undefined,
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
  
        console.log(`${formattedContacts.length} contacts avec numéro`);
  
        // Prendre les 5 premiers comme favoris
        setFavoriteContacts(formattedContacts.slice(0, 5));
        setAllContacts(formattedContacts);
  
        // Essayer de récupérer le numéro de téléphone de l'utilisateur (optionnel)
        try {
          const deviceInfo = require('react-native-device-info');
          const phoneNumber = await deviceInfo.getPhoneNumber();
          if (phoneNumber) {
            setUserPhoneNumber(phoneNumber);
          }
        } catch (err) {
          console.log('Impossible de récupérer le numéro de téléphone:', err);
        }
      } catch (err) {
        console.error('Erreur lors du chargement des contacts:', err);
        Alert.alert(
          'Erreur',
          'Impossible de charger les contacts. Veuillez vérifier les permissions.',
          [
            {text: 'OK', style: 'cancel'},
            {text: 'Réessayer', onPress: requestContactsPermission},
          ]
        );
      }
    };
  
    const filteredContacts = allContacts.filter(
      contact =>
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.phone.includes(searchQuery),
    );
  
    useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, []);
  
    const filteredFavorites = favoriteContacts.filter(
      contact =>
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.phone.includes(searchQuery),
    );
  
    const getInitials = (name: string) => {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    };
  
    return (
      <Animated.View style={[styles.container, {opacity: fadeAnim}]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Envoyer de l'argent</Text>
          <Text style={styles.subtitle}>Sélectionnez un contact</Text>
        </View>
  
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchBarContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Entrez un nom ou un numéro"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
  
          {/* New Number Button */}
          <TouchableOpacity style={styles.newNumberButton} activeOpacity={0.7}>
            <View style={styles.plusIcon}>
              <Text style={styles.plusText}>+</Text>
            </View>
            <Text style={styles.newNumberText}>Envoyer à un nouveau numéro</Text>
          </TouchableOpacity>
        </View>
  
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Favorite Contacts */}
          {filteredFavorites.length > 0 && permissionStatus === 'granted' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contacts favoris</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.favoritesScrollContainer}>
                {filteredFavorites.map((contact, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.favoriteItem}
                    activeOpacity={0.7}>
                    <View style={styles.favoriteAvatar}>
                      <Text style={styles.avatarInitials}>
                        {getInitials(contact.name)}
                      </Text>
                    </View>
                    <Text style={styles.favoriteName} numberOfLines={1}>
                      {contact.name}
                    </Text>
                    <Text style={styles.favoritePhone} numberOfLines={1}>
                      {contact.phone}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
  
          {/* All Contacts */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {searchQuery ? 'Résultats' : 'Mes contacts'}
            </Text>
            <View style={styles.contactsList}>
              {isLoading ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>Chargement...</Text>
                </View>
              ) : permissionStatus === 'denied' ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>
                    Permission d'accès aux contacts refusée
                  </Text>
                  <Text style={styles.emptySubtext}>
                    Pour utiliser cette fonctionnalité, autorisez l'accès aux contacts dans les paramètres
                  </Text>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={() => {
                      if (Platform.OS === 'ios') {
                        Linking.openURL('app-settings:');
                      } else {
                        Linking.openSettings();
                      }
                    }}
                    activeOpacity={0.7}>
                    <Text style={styles.retryButtonText}>Ouvrir les paramètres</Text>
                  </TouchableOpacity>
                </View>
              ) : permissionStatus === 'checking' ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>Vérification des permissions...</Text>
                </View>
              ) : filteredContacts.length > 0 ? (
                filteredContacts.map((contact, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.contactItem}
                    activeOpacity={0.7}>
                    <View style={styles.contactAvatar}>
                      <Text style={styles.avatarInitials}>
                        {getInitials(contact.name)}
                      </Text>
                    </View>
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactName}>{contact.name}</Text>
                      <Text style={styles.contactPhone}>{contact.phone}</Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>Aucun contact trouvé</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    );
  }
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#ffffff',
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 50,
    },
    header: {
      paddingVertical: 35,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderBottomLeftRadius: 25,
      borderBottomRightRadius: 25,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 15,
      color: '#666',
    },
    searchSection: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: '#e0e0e0',
      marginBottom: 20,
    },
    searchBarContainer: {
      backgroundColor: '#f5f5f5',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: '#e0e0e0',
    },
    searchInput: {
      fontSize: 16,
      color: '#333',
      padding: 0,
    },
    newNumberButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FFF9E6',
      borderRadius: 25,
      paddingVertical: 15,
      paddingHorizontal: 20,
    },
    plusIcon: {
      width: 28,
      height: 28,
      backgroundColor: '#FFB84D',
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 10,
    },
    plusText: {
      fontSize: 20,
      fontWeight: 'bold',
      color: 'white',
    },
    newNumberText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFB84D',
    },
    section: {
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: 12,
    },
    favoritesScrollContainer: {
      paddingRight: 20,
    },
    favoriteItem: {
      alignItems: 'center',
      width: 80,
      marginRight: 15,
    },
    favoriteAvatar: {
      width: 65,
      height: 65,
      backgroundColor: '#f0f0f0',
      borderRadius: 32.5,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 6,
    },
    avatarInitials: {
      fontSize: 20,
      fontWeight: '600',
      color: '#333',
    },
    favoriteName: {
      fontSize: 12,
      fontWeight: '600',
      color: '#333',
      marginBottom: 2,
      textAlign: 'center',
    },
    favoritePhone: {
      fontSize: 10,
      color: '#999',
      textAlign: 'center',
    },
    contactsList: {},
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'white',
      padding: 14,
      borderRadius: 16,
      marginBottom: 8,
    },
    contactAvatar: {
      width: 55,
      height: 55,
      backgroundColor: '#f0f0f0',
      borderRadius: 27.5,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    contactInfo: {
      flex: 1,
    },
    contactName: {
      fontSize: 16,
      fontWeight: '600',
      color: '#1a1a1a',
      marginBottom: 3,
    },
    contactPhone: {
      fontSize: 13,
      color: '#666',
    },
    emptyState: {
      padding: 40,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 15,
      color: '#999',
      textAlign: 'center',
      marginBottom: 10,
    },
    emptySubtext: {
      fontSize: 13,
      color: '#bbb',
      textAlign: 'center',
      marginBottom: 20,
    },
    retryButton: {
      backgroundColor: '#FFB84D',
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 25,
      marginTop: 10,
    },
    retryButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
    },
  });