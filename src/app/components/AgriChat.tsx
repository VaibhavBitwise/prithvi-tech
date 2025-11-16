"use client";

import { useChat } from "ai/react";
import type { Message } from "ai/react";
import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Send, Cloud, Wheat, ImageIcon, Plus, Leaf, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MemoizedMarkdown } from "./Memoized-markdown";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import MapComponent from "./MapComponent";


export function AgriChat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, append } =
    useChat({
      initialMessages: [
        {
          id: "welcome",
          role: "assistant",
          content:
            "Namaste! I'm your AI assistant for agriculture in India. How can I help you today?",
        },
      ],
    });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatCardRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const [prices, setPrices] = useState({ rice: 2500, wheat: 2300, maize: 1800, potato: 1200, onion: 1400 });
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    role: [] as string[],
    profileImage: null as File | null
  });
  const [userProfile, setUserProfile] = useState<{
    name: string;
    location: string;
    profileImage: string | null;
  } | null>(null);
  const [mapLocation, setMapLocation] = useState<string>('');
  const [weatherData, setWeatherData] = useState(null);
  const [farmData, setFarmData] = useState<any[]>([]);
  const [filteredFarmData, setFilteredFarmData] = useState<any[]>([]);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [buyForm, setBuyForm] = useState({
    cropName: '',
    vendorUID: '',
    paymentMode: '' as string
  });

  // Generate random sellers for buy modal
  const generateRandomSellersForBuy = (count: number = 5) => {
    const crops = ['Wheat', 'Rice', 'Maize', 'Sugarcane', 'Cotton', 'Soybean', 'Potato', 'Onion'];
    const sellers = [];
    for (let i = 0; i < count; i++) {
      const crop = crops[Math.floor(Math.random() * crops.length)];
      const qty = Math.floor(Math.random() * 100) + 10; // Qty between 10-110
      const cost = Math.floor(Math.random() * 5000) + 1000; // Cost between 1000-6000 per ton
      const contact = `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      sellers.push({
        id: `seller-${i + 1}`,
        name: `Seller ${i + 1}`,
        selling: crop,
        qty: `${qty} tons`,
        cost: `₹${cost}/ton`,
        contact,
      });
    }
    return sellers;
  };

  const [randomSellers, setRandomSellers] = useState<any[]>([]);
  const [showSellModal, setShowSellModal] = useState(false);
  const [sellForm, setSellForm] = useState({
    productName: '',
    description: '',
    cost: '',
    images: [] as File[]
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isMapMode, setIsMapMode] = useState(false);
  const [mapOpenedAfterRegistration, setMapOpenedAfterRegistration] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    if (isAtBottom) {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px tolerance
      setIsAtBottom(atBottom);
    }
  };

  useEffect(scrollToBottom, [messages]); //Fixed useEffect dependency

  useEffect(() => {
    if (isLoading) {
      scrollToBottom();
      chatCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isLoading]);

  useEffect(() => {
    fetchPrices(); // Initial fetch

    const interval = setInterval(fetchPrices, 5 * 60 * 1000); // Every 5 minutes

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchPrices();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredFarmData(farmData);
    } else {
      const filtered = farmData.filter((farm) =>
        Object.values(farm).some((value) =>
          value?.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredFarmData(filtered);
    }
  }, [searchQuery, farmData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      // Convert image to base64 for direct use
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const fetchPrices = () => {
    setPrices({
      rice: Math.floor(Math.random() * 500) + 2000,
      wheat: Math.floor(Math.random() * 500) + 2000,
      maize: Math.floor(Math.random() * 500) + 1500,
      potato: Math.floor(Math.random() * 500) + 1000,
      onion: Math.floor(Math.random() * 500) + 1200,
    });
  };

  const handleLocationAccess = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const weather = await fetchWeather(latitude, longitude);
          if (weather) {
            append({
              role: "assistant",
              content: `Current weather at your location: ${weather.description}, Temperature: ${weather.temp}°C, Humidity: ${weather.humidity}%`,
            });
          }
          setShowLocationModal(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          append({
            role: "assistant",
            content: "Unable to access location. Please enter your location manually.",
          });
          setShowLocationModal(false);
        }
      );
    } else {
      append({
        role: "assistant",
        content: "Geolocation is not supported by this browser.",
      });
      setShowLocationModal(false);
    }
  };

  const fetchWeather = async (lat: number, lon: number) => {
    const apiKey = "8b5d36d3515b7c4ffd88457833de5266";
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather API error");
      const data = await response.json();
      return {
        temp: data.main.temp,
        description: data.weather[0].description,
        humidity: data.main.humidity,
      };
    } catch (error) {
      console.error("Weather fetch error:", error);
      return null;
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSignUpModal(false); // Close modal immediately
    // Mock register - in real app, send to backend
    alert(`Registration successful! Name: ${registerForm.name}, Phone: ${registerForm.phone}, Email: ${registerForm.email}, Location: ${registerForm.location}, Category: ${registerForm.role.join(', ')}`);

    // Set user profile
    setUserProfile({
      name: registerForm.name,
      location: registerForm.location,
      profileImage: registerForm.profileImage ? URL.createObjectURL(registerForm.profileImage) : null
    });

    setMapLocation(registerForm.location); // Set map location from registration
    setIsMapMode(true); // Open map mode after registration

    // Load farm data if location is Jalandhar
    if (registerForm.location.toLowerCase().includes('jalandhar')) {
      fetch('/jalandhar_farms.csv')
        .then(response => response.text())
        .then(csvText => {
          const lines = csvText.split('\n');
          const headers = lines[0].split(',');
          const data = lines.slice(1).map(line => {
            const values = line.split(',');
            const obj: any = {};
            headers.forEach((header, index) => {
              obj[header.trim()] = values[index]?.trim();
            });
            return obj;
          });
          setFarmData(data);
        })
        .catch(error => console.error('Error loading farm data:', error));
    }

    setRegisterForm({ name: '', phone: '', email: '', location: '', role: [], profileImage: null });
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (imageUrl) {
      handleSubmit(e, {
        data: { imageUrl },
        experimental_attachments: [{ contentType: 'image/jpeg', url: imageUrl }],
        body: { location: mapLocation }, // Pass location for soil data
      });

      // Reset image state after submission
      setImage(null);
      setImageUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } else {
      handleSubmit(e, {
        body: { location: mapLocation }, // Pass location for soil data
      });
      setImage(null);
      setImageUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }

    // Scroll to bottom after submit
    setTimeout(scrollToBottom, 100);
  };

  return (
    <>
      <div className="min-h-screen bg-green-100 relative">
        <header className="bg-green-600 text-white py-4 px-6 flex justify-between items-center relative z-10">
          <div className="flex items-center space-x-4">
            <img
              src="/prithvi-project-logoo.jpeg"
              alt="Prithvi Project Logo"
              className="w-12 h-12 rounded-full object-cover"
            />
            <h1 className="text-2xl font-bold font-mokoto">Prithvi Tech</h1>
          </div>
          <nav className="flex space-x-4">
            <Button
              variant="outline"
              className="text-green-600 border-white bg-white"
              onClick={() => setShowSignUpModal(true)}
            >
              Register
            </Button>
            <Button
              variant="outline"
              className="text-green-600 border-white bg-white"
              onClick={() => {
                setRandomSellers(generateRandomSellersForBuy());
                setShowBuyModal(true);
              }}
            >
              Buy
            </Button>
            <Button
              variant="outline"
              className="text-green-600 border-white bg-white"
              onClick={() => setShowSellModal(true)}
            >
              Sell
            </Button>
            <Button
              variant="outline"
              className="text-green-600 border-white bg-white"
              onClick={() => window.location.href = '/about'}
            >
              About Us
            </Button>
          </nav>
        </header>

        {/* Search Bar */}
        <div className="py-4 px-6 relative z-10">
          <div className="container mx-auto flex items-center justify-center space-x-4">
            <Input
              type="text"
              placeholder="Search for soil data, crops, locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-md bg-white/80 backdrop-blur-sm"
              aria-label="Search"
            />
            <Button
              onClick={() => setShowLocationModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-md shadow-lg"
              title="Get Weather"
            >
              <img
                src="/weather-logo.png"
                alt="Weather Logo"
                className="w-6 h-6"
              />
            </Button>
            {userProfile && mapLocation && isMapMode && (
              <Button
                onClick={() => setIsMapMode(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-md shadow-lg"
                title="Exit Map Mode"
              >
                <Leaf className="w-6 h-6" />
              </Button>
            )}
          </div>
        </div>

        {/* Map Background */}
        <div className={`absolute inset-0 top-16 ${isMapMode ? 'z-10' : 'z-0'}`}>
          <MapComponent location={mapLocation} farmData={farmData} />
          {isMapMode && (
            <Button
              onClick={() => setIsMapMode(false)}
              className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg z-20"
              title="Close Map"
            >
              <RefreshCw className="w-6 h-6" />
            </Button>
          )}
        </div>

        <div className={`container mx-auto px-4 py-4 relative ${isMapMode ? 'z-0' : 'z-10'}`}>
          <div className="flex h-[calc(100vh-4rem)]">

            {/* User Profile Box on the left */}
            {userProfile && (
              <div className="w-full max-w-64 flex flex-col p-4 overflow-hidden">
                <Card className="bg-white/95 backdrop-blur-md shadow-xl rounded-xl border-2 border-black flex flex-col h-full">
                  <CardHeader className="flex-shrink-0">
                    <CardTitle className="text-2xl text-green-800 text-center">
                      User Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col items-center justify-center space-y-4">
                    <Avatar className="w-24 h-24">
                      <AvatarImage src={userProfile.profileImage || undefined} alt={userProfile.name} />
                      <AvatarFallback className="text-2xl">{userProfile.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="text-center space-y-2">
                      <h3 className="text-xl font-semibold text-green-800">{userProfile.name}</h3>
                      <p className="text-gray-600">Location: {userProfile.location}</p>
                      <p className="text-sm text-gray-500">Role: {registerForm.role.join(', ') || 'Not specified'}</p>
                    </div>
                    <div className="w-full space-y-2">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowSignUpModal(true)}
                      >
                        Edit Profile
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setUserProfile(null);
                          setMapLocation('');
                          setFarmData([]);
                        }}
                      >
                        Log Out
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Chatbot on the right */}
            <div className="flex-1 flex justify-end">
              <div className="w-full max-w-72 flex flex-col p-4 overflow-hidden">
                <Card ref={chatCardRef} className="bg-white/95 backdrop-blur-md shadow-xl rounded-xl border-2 border-black flex flex-col h-full">
                  <CardHeader className="flex-shrink-0">
                    <CardTitle className="text-2xl text-green-800">
                      Chat with Prithvi Tech
                    </CardTitle>
                  </CardHeader>
                  <CardContent
                    ref={scrollContainerRef}
                    className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-green-500 scrollbar-track-green-100"
                    onScroll={handleScroll}
                  >
                    <AnimatePresence>
                      {messages.map((m: Message) => (
                        <motion.div
                          key={m.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className={`mb-4 ${m.role === "user" ? "text-right" : "text-left"}`}
                        >
                          <span
                            className={`inline-block p-3 rounded-lg ${
                              m.role === "user"
                                ? "bg-green-500 text-white"
                                : "bg-white text-green-800 border border-green-300"
                            }`}
                          >
                            <MemoizedMarkdown id={m.id} content={m.content} />
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                  </CardContent>
                  <CardFooter className="flex-shrink-0">
                    <form onSubmit={handleFormSubmit} className="flex w-full space-x-2">
                      <Input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={handleInputChange}
                        className="flex-grow"
                        placeholder="Ask about crops, soil, weather..."
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        aria-label="Upload image"
                      />
                      {imageUrl && (
                        <div className="relative w-10 h-10">
                          <Image
                            src={imageUrl || "/placeholder.svg"}
                            alt="Uploaded"
                            layout="fill"
                            objectFit="cover"
                            className="rounded"
                          />
                        </div>
                      )}
                      <Button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-gray-600 hover:bg-gray-700"
                        title="Upload image"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="bg-green-600 hover:bg-green-700"
                        title="Send message"
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </form>
                  </CardFooter>
                </Card>
              </div>
            </div>
          </div>
          {/* Main Content */}
        </div>
      </div>

      {/* Location Access Modal */}
      <Dialog open={showLocationModal} onOpenChange={setShowLocationModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Allow Location Access</DialogTitle>
            <DialogDescription>
              To provide accurate weather information, please allow access to your location.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleLocationAccess}>Allow Location</Button>
            <Button variant="outline" onClick={() => setShowLocationModal(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Register Modal */}
      <Dialog open={showSignUpModal} onOpenChange={setShowSignUpModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register</DialogTitle>
            <DialogDescription>
              Create your account to access personalized features.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSignUp} className="space-y-4">
            <Input
              placeholder="Name"
              value={registerForm.name}
              onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
              required
              aria-label="Name"
            />
            <Input
              type="tel"
              placeholder="Phone Number"
              value={registerForm.phone}
              onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
              required
              aria-label="Phone Number"
            />
            <Input
              type="email"
              placeholder="Email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              required
              aria-label="Email"
            />
            <Input
              placeholder="Location"
              value={registerForm.location}
              onChange={(e) => setRegisterForm({ ...registerForm, location: e.target.value })}
              required
              aria-label="Location"
            />
            <div className="space-y-2">
              <label className="text-sm font-medium">Profile Image</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setRegisterForm({ ...registerForm, profileImage: e.target.files[0] });
                  }
                }}
                aria-label="Profile Image"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={registerForm.role.includes('Farmer')}
                    onChange={(e) => {
                      const role = 'Farmer';
                      setRegisterForm({
                        ...registerForm,
                        role: e.target.checked
                          ? [...registerForm.role, role]
                          : registerForm.role.filter(r => r !== role)
                      });
                    }}
                    aria-label="Farmer"
                  />
                  <span>Farmer</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={registerForm.role.includes('NGO')}
                    onChange={(e) => {
                      const role = 'NGO';
                      setRegisterForm({
                        ...registerForm,
                        role: e.target.checked
                          ? [...registerForm.role, role]
                          : registerForm.role.filter(r => r !== role)
                      });
                    }}
                    aria-label="NGO"
                  />
                  <span>NGO</span>
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Register</Button>
              <Button type="button" variant="outline" onClick={() => setShowSignUpModal(false)}>Cancel</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Farm Data Modal */}
      <Dialog open={showFarmModal} onOpenChange={setShowFarmModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Farm Data for Jalandhar</DialogTitle>
            <DialogDescription>
              Detailed farm information including soil data, crop recommendations, and suitability analysis.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {filteredFarmData.map((farm, index) => (
              <Card key={index} className="p-4">
                <CardHeader>
                  <CardTitle className="text-lg">Farm ID: {farm.Farm_ID}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><strong>Latitude:</strong> {farm.Latitude}</div>
                    <div><strong>Longitude:</strong> {farm.Longitude}</div>
                    <div><strong>Date:</strong> {farm.Date}</div>
                    <div><strong>Soil Moisture:</strong> {farm['Soil_Moisture (%)']}%</div>
                    <div><strong>Soil Temperature:</strong> {farm['Soil_Temperature (°C)']}°C</div>
                    <div><strong>Soil Type:</strong> {farm.Soil_Type}</div>
                    <div><strong>NDVI:</strong> {farm.NDVI}</div>
                    <div><strong>Rainfall:</strong> {farm.Rainfall_mm} mm</div>
                    <div><strong>Crop Recommended:</strong> {farm.Crop_Recommended}</div>
                    <div><strong>Suitability:</strong> <span className={farm.Suitability === 'Fit' ? 'text-green-600' : 'text-red-600'}>{farm.Suitability}</span></div>
                  </div>
                  {farm.Comments && (
                    <div className="mt-4 p-2 bg-yellow-50 border border-yellow-200 rounded">
                      <strong>Comments:</strong> {farm.Comments}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowFarmModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Buy Modal */}
      <Dialog open={showBuyModal} onOpenChange={setShowBuyModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Available Sellers</DialogTitle>
            <DialogDescription>
              Here are some sellers offering agricultural products. Contact them directly to purchase.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {randomSellers.map((seller) => (
              <Card key={seller.id} className="p-4">
                <CardContent>
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">{seller.name}</h3>
                      <p><strong>Selling:</strong> {seller.selling}</p>
                      <p><strong>Quantity:</strong> {seller.qty}</p>
                      <p><strong>Price:</strong> {seller.cost}</p>
                      <p><strong>Contact:</strong> {seller.contact}</p>
                    </div>
                    <Button
                      onClick={() => {
                        alert(`Contacting ${seller.name} at ${seller.contact}`);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Contact Seller
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowBuyModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sell Modal */}
      <Dialog open={showSellModal} onOpenChange={setShowSellModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sell Your Products</DialogTitle>
            <DialogDescription>
              Fill in the details to list your agricultural products for sale.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            alert(`Sell request submitted! Product: ${sellForm.productName}, Description: ${sellForm.description}, Cost: ${sellForm.cost}, Images: ${sellForm.images.length}`);
            setSellForm({ productName: '', description: '', cost: '', images: [] });
            setShowSellModal(false);
          }} className="space-y-4">
            <Input
              placeholder="Product Name"
              value={sellForm.productName}
              onChange={(e) => setSellForm({ ...sellForm, productName: e.target.value })}
              required
              aria-label="Product Name"
            />
            <Input
              placeholder="Description"
              value={sellForm.description}
              onChange={(e) => setSellForm({ ...sellForm, description: e.target.value })}
              required
              aria-label="Description"
            />
            <Input
              type="number"
              placeholder="Cost (in INR)"
              value={sellForm.cost}
              onChange={(e) => setSellForm({ ...sellForm, cost: e.target.value })}
              required
              aria-label="Cost"
            />
            <div className="space-y-2">
              <label className="text-sm font-medium">Upload Images</label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) {
                    setSellForm({ ...sellForm, images: Array.from(e.target.files) });
                  }
                }}
                aria-label="Upload Images"
              />
            </div>
            <DialogFooter className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  alert(`Request submitted! Product: ${sellForm.productName}, Description: ${sellForm.description}, Cost: ${sellForm.cost}`);
                  setSellForm({ productName: '', description: '', cost: '', images: [] });
                  setShowSellModal(false);
                }}
              >
                Put a Request
              </Button>
              <div className="flex space-x-2">
                <Button type="submit">Proceed to Pay</Button>
                <Button type="button" variant="outline" onClick={() => setShowSellModal(false)}>Cancel</Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
