import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { BarChart3, QrCode, ShoppingCart, Users, TrendingUp, Settings, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

// Mock data for charts
const visitData = [
  { day: "Lun", visits: 120 },
  { day: "Mar", visits: 150 },
  { day: "Mer", visits: 180 },
  { day: "Jeu", visits: 160 },
  { day: "Ven", visits: 220 },
  { day: "Sam", visits: 280 },
  { day: "Dim", visits: 200 },
];

const orderData = [
  { day: "Lun", orders: 12 },
  { day: "Mar", orders: 18 },
  { day: "Mer", orders: 22 },
  { day: "Jeu", orders: 20 },
  { day: "Ven", orders: 35 },
  { day: "Sam", orders: 42 },
  { day: "Dim", visits: 28 },
];

const productData = [
  { name: "Pizza", value: 35, fill: "#ff6b6b" },
  { name: "Burger", value: 25, fill: "#4ecdc4" },
  { name: "Salade", value: 20, fill: "#45b7d1" },
  { name: "Dessert", value: 20, fill: "#f9ca24" },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("week");

  // Fetch data
  const restaurantQuery = trpc.restaurant.me.useQuery();
  const statisticsQuery = trpc.statistics.dashboard.useQuery({ period });
  const categoriesQuery = trpc.category.list.useQuery();
  const ordersQuery = trpc.order.list.useQuery({ limit: 10 });

  if (!user) {
    navigate("/");
    return null;
  }

  const restaurant = restaurantQuery.data;
  const stats = statisticsQuery.data;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Menu className="w-6 h-6 text-orange-600" />
              <span className="text-xl font-bold text-gray-900">MenuSmart</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <span className="text-sm text-gray-600">
                {restaurant?.name || "Mon Restaurant"}
              </span>
              <Button variant="outline" size="sm" onClick={() => navigate("/settings")}>
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden pb-4 border-t border-gray-200"
            >
              <div className="flex flex-col gap-2 mt-4">
                <Button variant="outline" size="sm" className="w-full" onClick={() => navigate("/settings")}>
                  <Settings className="w-4 h-4 mr-2" />
                  Paramètres
                </Button>
                <Button variant="ghost" size="sm" className="w-full" onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial="initial"
          animate="animate"
          variants={{
            animate: {
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.1,
              },
            },
          }}
        >
          <motion.div variants={fadeInUp} className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Bienvenue, {user.name || "Restaurant"}!
            </h1>
            <p className="text-gray-600">
              Voici un aperçu de votre activité
            </p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Visites du Menu</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stats?.menuVisits || 0}
                  </p>
                </div>
                <BarChart3 className="w-12 h-12 text-orange-100" />
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Commandes</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stats?.totalOrders || 0}
                  </p>
                </div>
                <ShoppingCart className="w-12 h-12 text-blue-100" />
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Chiffre d'Affaires</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {(stats?.totalRevenue || 0).toFixed(0)} FCFA
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-green-100" />
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Catégories</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {categoriesQuery.data?.length || 0}
                  </p>
                </div>
                <Menu className="w-12 h-12 text-purple-100" />
              </div>
            </Card>
          </motion.div>

          {/* Period Filter */}
          <motion.div variants={fadeInUp} className="mb-8">
            <div className="flex gap-2">
              {(["day", "week", "month", "year"] as const).map((p) => (
                <Button
                  key={p}
                  variant={period === p ? "default" : "outline"}
                  onClick={() => setPeriod(p)}
                  className={period === p ? "bg-orange-600 hover:bg-orange-700" : ""}
                >
                  {p === "day" && "Jour"}
                  {p === "week" && "Semaine"}
                  {p === "month" && "Mois"}
                  {p === "year" && "Année"}
                </Button>
              ))}
            </div>
          </motion.div>

          {/* Charts */}
          <motion.div variants={fadeInUp} className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Visits Chart */}
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Visites du Menu</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={visitData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="visits" stroke="#ff6b35" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Orders Chart */}
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Commandes</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={orderData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#ff6b35" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Products Distribution */}
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Produits Populaires</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={productData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {productData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Actions Rapides</h3>
              <div className="space-y-3">
                <Button
                  className="w-full justify-start bg-orange-50 text-orange-600 hover:bg-orange-100"
                  onClick={() => navigate("/products")}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Gérer les Produits
                </Button>
                <Button
                  className="w-full justify-start bg-blue-50 text-blue-600 hover:bg-blue-100"
                  onClick={() => navigate("/qr-code")}
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Générer QR Code
                </Button>
                <Button
                  className="w-full justify-start bg-green-50 text-green-600 hover:bg-green-100"
                  onClick={() => navigate("/menu")}
                >
                  <Menu className="w-4 h-4 mr-2" />
                  Voir le Menu Public
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Recent Orders */}
          <motion.div variants={fadeInUp}>
            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Commandes Récentes</h3>
              {ordersQuery.isLoading ? (
                <p className="text-gray-600">Chargement...</p>
              ) : ordersQuery.data && ordersQuery.data.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Commande
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Type
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Montant
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Statut
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersQuery.data.map((order) => (
                        <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-900">{order.orderNumber}</td>
                          <td className="py-3 px-4 text-gray-600">
                            {order.orderType === "whatsapp" && "WhatsApp"}
                            {order.orderType === "onsite" && "Sur place"}
                            {order.orderType === "takeaway" && "À emporter"}
                            {order.orderType === "delivery" && "Livraison"}
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-semibold">
                            {parseFloat(order.totalPrice.toString()).toFixed(0)} FCFA
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              order.status === "completed" ? "bg-green-100 text-green-800" :
                              order.status === "cancelled" ? "bg-red-100 text-red-800" :
                              "bg-yellow-100 text-yellow-800"
                            }`}>
                              {order.status === "pending" && "En attente"}
                              {order.status === "confirmed" && "Confirmée"}
                              {order.status === "preparing" && "En préparation"}
                              {order.status === "ready" && "Prête"}
                              {order.status === "completed" && "Complétée"}
                              {order.status === "cancelled" && "Annulée"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-600">Aucune commande pour le moment</p>
              )}
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
