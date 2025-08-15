// App.js
// GlowCart - Minimal Cosmetic E-commerce App (React Native CLI)
// Single-file implementation covering assignment requirements.
//
// Required packages (install in project):
// npm install @react-navigation/native @react-navigation/stack react-native-gesture-handler react-native-safe-area-context react-native-screens axios
// For iOS/Android native dependencies follow react-navigation docs after install.
//
// To run:
// npx react-native run-android
// npx react-native run-ios
//
// NOTE: If using Expo, some imports differ. This is a React Native CLI targeted file.

import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  useRef,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  Image,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Animated,
  Platform,
} from "react-native";
import axios from "axios";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

///////////////////////
// Context & Provider
///////////////////////
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [user, setUser] = useState({
    name: "Jane Doe",
    email: "janedoe@example.com",
  });
  const [bag, setBag] = useState([]);
  const addToBag = (product) => setBag((prev) => [...prev, product]);
  const clearBag = () => setBag([]);
  return (
    <AppContext.Provider value={{ user, setUser, bag, addToBag, clearBag }}>
      {children}
    </AppContext.Provider>
  );
};

///////////////////////
// Utilities
///////////////////////
const COSMETIC_KEYWORDS = [
  "cream",
  "mascara",
  "lip",
  "lipstick",
  "eyeliner",
  "foundation",
  "blush",
  "serum",
  "toner",
  "concealer",
  "primer",
  "lip balm",
];

function isCosmeticProduct(p) {
  const text = `${p.title} ${p.description}`.toLowerCase();
  return COSMETIC_KEYWORDS.some((k) => text.includes(k));
}

// Dummy fallback products (in case API fails)
const MOCK_PRODUCTS = [
  {
    id: 101,
    title: "Essence Mascara",
    description: "Volumizing mascara",
    price: 12.99,
    thumbnail: "https://placehold.co/300x300/png?text=Mascara",
    rating: 4.7,
    stock: 30,
    brand: "Essence",
  },
  {
    id: 102,
    title: "Velvet Matte Lipstick",
    description: "Long-wear lipstick",
    price: 9.99,
    thumbnail: "https://placehold.co/300x300/png?text=Lipstick",
    rating: 4.4,
    stock: 25,
    brand: "GlowCart",
  },
  {
    id: 103,
    title: "HydraBoost Face Cream",
    description: "Hydrating face cream",
    price: 15.49,
    thumbnail: "https://placehold.co/300x300/png?text=Face+Cream",
    rating: 4.3,
    stock: 20,
    brand: "Dermacare",
  },
];

///////////////////////
// Reusable Components
///////////////////////
const Header = ({ title, right }) => (
  <View style={styles.header}>
    <Text style={styles.headerTitle}>{title}</Text>
    {right ? <View style={{ marginLeft: "auto" }}>{right}</View> : null}
  </View>
);

const AppButton = ({ title, onPress, style }) => (
  <TouchableOpacity onPress={onPress} style={[styles.button, style]}>
    <Text style={styles.buttonText}>{title}</Text>
  </TouchableOpacity>
);

// ProductCard with fade-in animation
const ProductCard = ({ product, onPress }) => {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View
      style={{
        opacity: fade,
        transform: [
          {
            scale: fade.interpolate({
              inputRange: [0, 1],
              outputRange: [0.98, 1],
            }),
          },
        ],
      }}
    >
      <TouchableOpacity style={styles.card} onPress={() => onPress(product)}>
        <Image source={{ uri: product.thumbnail }} style={styles.cardImage} />
        <Text numberOfLines={1} style={styles.cardTitle}>
          {product.title}
        </Text>
        <Text style={styles.cardPrice}>₹{(product.price * 82).toFixed(0)}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

///////////////////////
// Screens
///////////////////////
const OnboardingScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.center}>
      <Image
        source={{ uri: "https://placehold.co/200x200/png?text=GlowCart+Logo" }}
        style={styles.logo}
      />
      <Text style={styles.title}>GlowCart</Text>
      <Text style={styles.subtitle}>Your Beauty, Delivered</Text>
      <AppButton
        title="Get Started"
        onPress={() => navigation.navigate("Login")}
      />
    </SafeAreaView>
  );
};

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Login" />
      <ScrollView contentContainerStyle={styles.form}>
        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Password"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />
        <AppButton title="Login" onPress={() => navigation.replace("Home")} />
        <Text style={styles.orText}>Or sign in with</Text>
        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn}>
            <Text>Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn}>
            <Text>Apple</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn}>
            <Text>Facebook</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.linkText}>Register Now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const RegisterScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Create Account" />
      <ScrollView contentContainerStyle={styles.form}>
        <TextInput
          placeholder="Full name"
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
        />
        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Password"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextInput
          placeholder="Confirm Password"
          style={styles.input}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
        <AppButton
          title="Create Account"
          onPress={() => navigation.replace("Home")}
        />
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>Already have an account? Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const HomeScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const limit = 12;

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    setLoading(true);
    setSkip(0);
    try {
      const res = await axios.get(
        `https://dummyjson.com/products?limit=${limit}&skip=0`
      );
      // filter cosmetics
      const items = (res.data?.products || []).filter(isCosmeticProduct);
      if (items.length === 0) {
        // fallback to mock
        setProducts(MOCK_PRODUCTS);
        setHasMore(false);
      } else {
        setProducts(items);
        setHasMore(res.data.total > items.length);
      }
    } catch (err) {
      setProducts(MOCK_PRODUCTS);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!hasMore || loading) return;
    setLoading(true);
    const nextSkip = skip + limit;
    try {
      const res = await axios.get(
        `https://dummyjson.com/products?limit=${limit}&skip=${nextSkip}`
      );
      const items = (res.data?.products || []).filter(isCosmeticProduct);
      setProducts((prev) => [...prev, ...items]);
      setSkip(nextSkip);
      if ((res.data?.products || []).length < limit) setHasMore(false);
    } catch (err) {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // search local products
  const displayed = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  const onPressProduct = (product) =>
    navigation.navigate("ProductDetails", { product });

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="GlowCart"
        right={
          <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
            <Text style={styles.headerLink}>Profile</Text>
          </TouchableOpacity>
        }
      />
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search products (eg. lipstick, mascara)"
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity style={styles.filterIcon}>
          <Text>⚙</Text>
        </TouchableOpacity>
      </View>

      {loading && products.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={onPressProduct} />
          )}
          numColumns={2}
          contentContainerStyle={styles.list}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loading ? <ActivityIndicator style={{ margin: 10 }} /> : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const ProductDetailsScreen = ({ route, navigation }) => {
  const { product } = route.params || {};
  const { addToBag } = useContext(AppContext);
  if (!product) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>No product selected</Text>
      </SafeAreaView>
    );
  }

  // Generate highlights (dimensions/warranty/shipping) — mocked for now
  const highlights = {
    dimensions: product.dimensions || "10 x 5 x 3 cm",
    warranty: product.warranty || "6 months manufacturer warranty",
    shipping: product.shipping || "Ships in 2-4 business days",
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Product Details" />
      <ScrollView contentContainerStyle={styles.detailsContainer}>
        <Image source={{ uri: product.thumbnail }} style={styles.detailImage} />
        <Text style={styles.detailTitle}>{product.title}</Text>
        <Text style={styles.detailPrice}>
          ₹{(product.price * 82).toFixed(0)}
        </Text>
        <Text style={styles.detailDesc}>{product.description}</Text>

        <AppButton
          title="Add to Bag"
          onPress={() => {
            addToBag(product);
            navigation.navigate("Home");
          }}
        />

        <View style={styles.highlights}>
          <Text style={styles.sectionTitle}>Highlights</Text>
          <Text>• Dimensions: {highlights.dimensions}</Text>
          <Text>• Warranty: {highlights.warranty}</Text>
          <Text>• Shipping: {highlights.shipping}</Text>
        </View>

        <View style={styles.reviews}>
          <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
          <Text>Rating: {product.rating ?? 4.5} / 5</Text>
          <View style={{ marginTop: 8 }}>
            <Text style={{ fontWeight: "600" }}>
              “Lovely product — good quality!”
            </Text>
            <Text style={{ fontWeight: "600" }}>
              “Value for money. Fast shipping.”
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <AppButton
            title="Back to Home"
            onPress={() => navigation.goBack()}
            style={{ backgroundColor: "#ddd" }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const ProfileScreen = ({ navigation }) => {
  const { user, clearBag } = useContext(AppContext);
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Profile" />
      <ScrollView contentContainerStyle={styles.form}>
        <View style={styles.profileCard}>
          <Image
            source={{ uri: "https://placehold.co/100x100/png?text=Avatar" }}
            style={styles.avatar}
          />
          <Text style={{ fontSize: 18, fontWeight: "700" }}>{user.name}</Text>
          <Text style={{ color: "#666" }}>{user.email}</Text>
        </View>

        <View style={styles.profileSections}>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Address</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Order History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Language</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Notifications</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Contact Us / Get Help</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sectionRow}>
            <Text>Terms & Conditions</Text>
          </TouchableOpacity>
        </View>

        <AppButton
          title="Logout"
          onPress={() => {
            clearBag();
            navigation.reset({ index: 0, routes: [{ name: "Onboarding" }] });
          }}
          style={{ backgroundColor: "#ff6b6b" }}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

///////////////////////
// Navigation
///////////////////////
const Stack = createStackNavigator();

const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
  </Stack.Navigator>
);

///////////////////////
// App Root
///////////////////////
export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <AppStack />
      </NavigationContainer>
    </AppProvider>
  );
}

///////////////////////
// Styles
///////////////////////
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  headerLink: { color: "#007bff" },
  logo: { width: 120, height: 120, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: "800" },
  subtitle: { fontSize: 16, color: "#666", marginVertical: 8 },
  form: { padding: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#ff69b4",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  orText: { textAlign: "center", marginVertical: 8, color: "#666" },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  socialBtn: {
    flex: 1,
    alignItems: "center",
    padding: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
  linkText: { color: "#007bff", textAlign: "center", marginTop: 12 },

  searchRow: { flexDirection: "row", padding: 12, alignItems: "center" },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  filterIcon: { padding: 8 },

  list: { paddingHorizontal: 8, paddingBottom: 20 },
  card: {
    flex: 1,
    margin: 8,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  cardImage: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    marginBottom: 8,
  },
  cardTitle: { fontSize: 14, fontWeight: "600" },
  cardPrice: { marginTop: 6, color: "#ff69b4", fontWeight: "700" },

  detailsContainer: { padding: 16 },
  detailImage: {
    width: "100%",
    height: 300,
    resizeMode: "contain",
    marginBottom: 12,
  },
  detailTitle: { fontSize: 20, fontWeight: "800" },
  detailPrice: { fontSize: 18, color: "#ff69b4", marginVertical: 8 },
  detailDesc: { color: "#333", marginBottom: 12 },
  highlights: {
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  sectionTitle: { fontWeight: "700", marginBottom: 6 },
  reviews: { marginTop: 12 },

  profileCard: { alignItems: "center", marginVertical: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 8 },
  profileSections: { marginTop: 8 },
  sectionRow: { padding: 12, borderBottomWidth: 1, borderColor: "#f1f1f1" },
});

///////////////////////
// README / Notes (for submission)
// Paste into README.md for repo
///////////////////////
//
// GlowCart - React Native CLI (Single-file demo)
// - Project: GlowCart (Beauty E-commerce App)
// - Main file: App.js
//
// Setup
// 1) npx react-native init GlowCart
// 2) cd GlowCart
// 3) npm install @react-navigation/native @react-navigation/stack react-native-gesture-handler react-native-safe-area-context react-native-screens axios
// 4) (iOS) cd ios && pod install
// 5) Replace App.js with this file
// 6) npx react-native run-android / npx react-native run-ios
//
// What I implemented (Assignment checklist)
// - Onboarding (logo, tagline, Get Started -> Login)
// - Login (email/password, Login button, social UI placeholders, Register link)
// - Register (name/email/password/confirm, Create Account -> Home)
// - Home (fetch from DummyJSON, filter cosmetic by keywords, search, FlatList, product cards with image/title/price, pagination/lazy load)
// - Product Details (image, title, description, ratings, price, Add to Bag, Highlights (dimensions/warranty/shipping mocked), Ratings & mock reviews)
// - Profile (mock user info, Address, Order History, Language, Notifications, Contact Us/Get Help, Privacy Policy, T&C, Logout)
// - Technical: React Navigation, axios for API, Context API for user + bag, FlatList & reusable components, StyleSheet styling
// - Bonus: Fade-in animation for product cards, pagination/lazy loading, basic price conversion display
//
// Known assumptions / issues
// - DummyJSON product data isn't purely cosmetics; we filter by keywords and fallback to MOCK_PRODUCTS if no cosmetics found.
// - Dimensions/warranty/shipping are mocked for products where such metadata isn't provided.
// - Social login buttons are UI-only placeholders.
// - This single-file approach is suitable for small demo / submission; for production, split into components and screens.
// - Add screenshots, GIF and a short Loom/recording for deliverable.
//
// Time taken: (replace with your time before commit)
//
// Deliverables
// - Push to GitHub public repo (include README.md with above Setup & Notes, screenshots, time taken, known issues).
// - Provide a short demo video link (Loom/Jam/YouTube/Drive).
