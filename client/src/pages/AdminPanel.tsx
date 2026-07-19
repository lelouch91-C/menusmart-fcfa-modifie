import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { BarChart3, Users, Store, CreditCard, Edit2, Trash2, X, Save, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function AdminPanel() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Check if user is admin
  if (!user || user.role !== "admin") {
    navigate("/");
    return null;
  }

  const [activeTab, setActiveTab] = useState("restaurants");
  const [searchQuery, setSearchQuery] = useState("");

  // Queries - Mock data for now since admin routes need to be added to backend
  const restaurantsQuery = { data: [], isLoading: false, refetch: () => {} };
  const usersQuery = { data: [], isLoading: false, refetch: () => {} };
  const subscriptionsQuery = { data: [], isLoading: false };
  const paymentsQuery = { data: [], isLoading: false };

  // Mutations - Mock for now
  const deleteRestaurantMutation = {
    mutate: () => {
      toast.success("Restaurant supprimé");
    },
    isPending: false,
  };

  const deleteUserMutation = {
    mutate: () => {
      toast.success("Utilisateur supprimé");
    },
    isPending: false,
  };

  const filteredRestaurants = restaurantsQuery.data?.filter((r: any) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredUsers = usersQuery.data?.filter((u: any) =>
    (u.name || u.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/dashboard")}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Panneau d'Administration</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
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
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <motion.div variants={fadeInUp}>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Restaurants</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {restaurantsQuery.data?.length || 0}
                  </p>
                </div>
                <Store className="w-12 h-12 text-orange-100" />
              </div>
            </Card>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Utilisateurs</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {usersQuery.data?.length || 0}
                  </p>
                </div>
                <Users className="w-12 h-12 text-blue-100" />
              </div>
            </Card>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Abonnements</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {subscriptionsQuery.data?.length || 0}
                  </p>
                </div>
                <CreditCard className="w-12 h-12 text-green-100" />
              </div>
            </Card>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Paiements</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {paymentsQuery.data?.length || 0}
                  </p>
                </div>
                <BarChart3 className="w-12 h-12 text-purple-100" />
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
            <TabsTrigger value="users">Utilisateurs</TabsTrigger>
            <TabsTrigger value="subscriptions">Abonnements</TabsTrigger>
            <TabsTrigger value="payments">Paiements</TabsTrigger>
          </TabsList>

          {/* Restaurants Tab */}
          <TabsContent value="restaurants" className="space-y-6">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <div className="flex gap-2 mb-6">
                <Input
                  placeholder="Rechercher un restaurant..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
              </div>

              <Card className="p-6">
                {restaurantsQuery.isLoading ? (
                  <p className="text-gray-600">Chargement...</p>
                ) : filteredRestaurants.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Nom
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Email
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Téléphone
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Créé le
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-900">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRestaurants.map((restaurant: any) => (
                          <tr key={restaurant.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 text-gray-900 font-semibold">
                              {restaurant.name}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {restaurant.email}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {restaurant.phone}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {new Date(restaurant.createdAt).toLocaleDateString("fr-FR")}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  deleteRestaurantMutation.mutate()
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">Aucun restaurant trouvé</p>
                )}
              </Card>
            </motion.div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <div className="flex gap-2 mb-6">
                <Input
                  placeholder="Rechercher un utilisateur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
              </div>

              <Card className="p-6">
                {usersQuery.isLoading ? (
                  <p className="text-gray-600">Chargement...</p>
                ) : filteredUsers.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Nom
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Email
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Rôle
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Dernière connexion
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-900">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u: any) => (
                          <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 text-gray-900 font-semibold">
                              {u.name}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {u.email}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                u.role === "admin"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}>
                                {u.role === "admin" ? "Admin" : "Utilisateur"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {new Date(u.lastSignedIn).toLocaleDateString("fr-FR")}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  deleteUserMutation.mutate()
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">Aucun utilisateur trouvé</p>
                )}
              </Card>
            </motion.div>
          </TabsContent>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions" className="space-y-6">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <Card className="p-6">
                {subscriptionsQuery.isLoading ? (
                  <p className="text-gray-600">Chargement...</p>
                ) : subscriptionsQuery.data && subscriptionsQuery.data.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Restaurant
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Plan
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Cycle
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Statut
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Début
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Fin
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {subscriptionsQuery.data.map((sub: any) => (
                          <tr key={sub.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 text-gray-900 font-semibold">
                              {sub.restaurantId}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {sub.plan === "free" && "Gratuit"}
                              {sub.plan === "premium" && "Premium"}
                              {sub.plan === "business" && "Business"}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {sub.billingCycle === "monthly" ? "Mensuel" : "Annuel"}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                sub.status === "active"
                                  ? "bg-green-100 text-green-800"
                                  : sub.status === "cancelled"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}>
                                {sub.status === "active" && "Actif"}
                                {sub.status === "cancelled" && "Annulé"}
                                {sub.status === "expired" && "Expiré"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {new Date(sub.startDate).toLocaleDateString("fr-FR")}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {new Date(sub.endDate).toLocaleDateString("fr-FR")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">Aucun abonnement trouvé</p>
                )}
              </Card>
            </motion.div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-6">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <Card className="p-6">
                {paymentsQuery.isLoading ? (
                  <p className="text-gray-600">Chargement...</p>
                ) : paymentsQuery.data && paymentsQuery.data.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Référence
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Montant
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Méthode
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Statut
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">
                            Date
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentsQuery.data.map((payment: any) => (
                          <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 text-gray-900 font-semibold">
                              {payment.transactionId}
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {parseFloat(payment.amount.toString()).toFixed(0)} FCFA
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {payment.paymentMethod === "stripe" && "Stripe"}
                              {payment.paymentMethod === "mtn" && "MTN"}
                              {payment.paymentMethod === "orange" && "Orange Money"}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                payment.status === "completed"
                                  ? "bg-green-100 text-green-800"
                                  : payment.status === "failed"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}>
                                {payment.status === "completed" && "Complété"}
                                {payment.status === "failed" && "Échoué"}
                                {payment.status === "pending" && "En attente"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600">
                              {new Date(payment.createdAt).toLocaleDateString("fr-FR")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">Aucun paiement trouvé</p>
                )}
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
