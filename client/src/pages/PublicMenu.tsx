import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Search, ShoppingCart, Moon, Sun, ChefHat } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function PublicMenu() {
  const [, navigate] = useLocation();
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);

  // Get restaurant ID from URL or props
  useEffect(() => {
    // In a real app, this would come from URL params or props
    const id = new URLSearchParams(window.location.search).get("restaurantId");
    if (id) {
      setRestaurantId(parseInt(id));
    }
  }, []);

  // Queries
  const menuQuery = trpc.menu.getMenu.useQuery(
    { restaurantId: restaurantId || 0 },
    { enabled: !!restaurantId }
  );

  // Track visit
  useEffect(() => {
    if (restaurantId) {
      trpc.menu.trackVisit.useMutation().mutate({
        restaurantId,
        userAgent: navigator.userAgent,
      });
    }
  }, [restaurantId]);

  if (!restaurantId) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <ChefHat className="w-12 h-12 text-orange-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">MenuSmart</h1>
          <p className="text-gray-600 mb-4">
            Scannez un QR Code pour voir le menu du restaurant
          </p>
          <Button onClick={() => navigate("/")} className="bg-orange-600 hover:bg-orange-700">
            Retour à l'accueil
          </Button>
        </Card>
      </div>
    );
  }

  const restaurant = menuQuery.data?.restaurant;
  const categories = menuQuery.data?.categories || [];

  const filteredCategories = categories.filter((cat) => {
    if (!selectedCategory) return true;
    return cat.id === selectedCategory;
  });

  const filteredProducts = filteredCategories.flatMap((cat) =>
    cat.products?.filter((p: any) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []
  );

  const handleAddToCart = (product: any) => {
    setCart([...cart, { ...product, cartId: Math.random() }]);
    toast.success(`${product.name} ajouté au panier`);
  };

  const handleRemoveFromCart = (cartId: number) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + parseFloat(item.price.toString()),
    0
  );

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className={`min-h-screen ${darkMode ? "bg-gray-900" : "bg-white"}`}>
        {/* Header */}
        <div
          className={`sticky top-0 z-40 border-b ${
            darkMode
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <ChefHat
                  className={`w-8 h-8 ${
                    darkMode ? "text-orange-400" : "text-orange-600"
                  }`}
                />
                <h1
                  className={`text-2xl font-bold ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  {restaurant?.name || "Menu"}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDarkMode(!darkMode)}
                >
                  {darkMode ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </Button>
                <Button
                  size="sm"
                  className="bg-orange-600 hover:bg-orange-700 relative"
                  onClick={() => setShowCart(!showCart)}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className={`absolute left-3 top-3 w-5 h-5 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`} />
              <Input
                placeholder="Rechercher un produit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`pl-10 ${
                  darkMode
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Categories Sidebar */}
            <div>
              <h3
                className={`font-bold mb-4 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Catégories
              </h3>
              <div className="space-y-2">
                <Button
                  variant={selectedCategory === null ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory(null)}
                >
                  Tous
                </Button>
                {categories.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={
                      selectedCategory === cat.id ? "default" : "outline"
                    }
                    className="w-full justify-start"
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="lg:col-span-3">
              {menuQuery.isLoading ? (
                <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  Chargement...
                </p>
              ) : filteredProducts.length > 0 ? (
                <motion.div
                  initial="initial"
                  animate="animate"
                  variants={{
                    animate: {
                      transition: {
                        staggerChildren: 0.1,
                      },
                    },
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  {filteredProducts.map((product: any, index) => (
                    <motion.div key={index} variants={fadeInUp}>
                      <Card
                        className={`p-4 h-full flex flex-col hover:shadow-lg transition-shadow ${
                          darkMode
                            ? "bg-gray-800 border-gray-700"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-40 object-cover rounded-lg mb-4"
                          />
                        )}
                        <h3
                          className={`font-bold mb-2 ${
                            darkMode ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {product.name}
                        </h3>
                        {product.description && (
                          <p
                            className={`text-sm mb-3 flex-1 ${
                              darkMode ? "text-gray-400" : "text-gray-600"
                            }`}
                          >
                            {product.description}
                          </p>
                        )}

                        {/* Badges */}
                        <div className="flex gap-2 mb-3">
                          {product.isNew && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                              Nouveau
                            </span>
                          )}
                          {product.isPopular && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                              Populaire
                            </span>
                          )}
                          {product.isOutOfStock && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                              Épuisé
                            </span>
                          )}
                        </div>

                        {/* Price and Button */}
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-lg font-bold text-orange-600">
                              {parseFloat(product.price.toString()).toFixed(0)} FCFA
                            </span>
                            {product.promotionalPrice && (
                              <span className="text-sm text-gray-500 line-through ml-2">
                                {parseFloat(product.promotionalPrice.toString()).toFixed(0)} FCFA
                              </span>
                            )}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAddToCart(product)}
                            disabled={product.isOutOfStock}
                            className="bg-orange-600 hover:bg-orange-700"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  Aucun produit trouvé
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Cart Drawer */}
        {showCart && (
          <motion.div
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className={`fixed right-0 top-0 h-full w-96 ${
              darkMode ? "bg-gray-800" : "bg-white"
            } shadow-lg z-50 overflow-y-auto`}
          >
            <div className="p-6">
              <h2
                className={`text-2xl font-bold mb-4 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Panier
              </h2>

              {cart.length > 0 ? (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div
                        key={item.cartId}
                        className={`flex justify-between items-center p-3 rounded-lg ${
                          darkMode ? "bg-gray-700" : "bg-gray-100"
                        }`}
                      >
                        <div>
                          <p
                            className={`font-semibold ${
                              darkMode ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {item.name}
                          </p>
                          <p className="text-orange-600 font-bold">
                            {parseFloat(item.price.toString()).toFixed(0)} FCFA
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRemoveFromCart(item.cartId)}
                        >
                          Retirer
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div
                    className={`border-t ${
                      darkMode ? "border-gray-700" : "border-gray-200"
                    } pt-4 mb-6`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <span
                        className={`font-bold ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Total:
                      </span>
                      <span className="text-2xl font-bold text-orange-600">
                        {totalPrice.toFixed(0)} FCFA
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => {
                        const message = `Commande: ${cart
                          .map((item) => `${item.name} (${parseFloat(item.price.toString()).toFixed(0)} FCFA)`)
                          .join(", ")} - Total: ${totalPrice.toFixed(0)} FCFA`;
                        window.open(
                          `https://wa.me/?text=${encodeURIComponent(message)}`
                        );
                      }}
                    >
                      Commander via WhatsApp
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => setCart([])}
                    >
                      Vider le panier
                    </Button>
                  </div>
                </>
              ) : (
                <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  Votre panier est vide
                </p>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
