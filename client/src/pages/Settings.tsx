import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Save, ArrowLeft, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function Settings() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  // Queries
  const restaurantQuery = trpc.restaurant.me.useQuery();
  const subscriptionQuery = trpc.subscription.me.useQuery();

  // Mutations
  const updateRestaurantMutation = trpc.restaurant.update.useMutation({
    onSuccess: () => {
      toast.success("Paramètres mis à jour");
      restaurantQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const upgradeSubscriptionMutation = trpc.subscription.upgrade.useMutation({
    onSuccess: () => {
      toast.success("Abonnement mis à jour");
      subscriptionQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  // Form states
  const [restaurantForm, setRestaurantForm] = useState({
    name: restaurantQuery.data?.name || "",
    description: restaurantQuery.data?.description || "",
    email: restaurantQuery.data?.email || "",
    phone: restaurantQuery.data?.phone || "",
    whatsapp: restaurantQuery.data?.whatsapp || "",
    address: restaurantQuery.data?.address || "",
    facebook: restaurantQuery.data?.facebook || "",
    instagram: restaurantQuery.data?.instagram || "",
    website: restaurantQuery.data?.website || "",
    primaryColor: restaurantQuery.data?.primaryColor || "#ff6b35",
    secondaryColor: restaurantQuery.data?.secondaryColor || "#f9ca24",
    accentColor: restaurantQuery.data?.accentColor || "#ff6b35",
  });

  if (!user) {
    navigate("/");
    return null;
  }

  const restaurant = restaurantQuery.data;
  const subscription = subscriptionQuery.data;

  const handleSaveRestaurant = () => {
    updateRestaurantMutation.mutate(restaurantForm);
  };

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
              <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="restaurant" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
            <TabsTrigger value="subscription">Abonnement</TabsTrigger>
            <TabsTrigger value="account">Compte</TabsTrigger>
          </TabsList>

          {/* Restaurant Tab */}
          <TabsContent value="restaurant">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Informations du Restaurant
                </h2>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label>Nom du restaurant</Label>
                      <Input
                        value={restaurantForm.name}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={restaurantForm.email}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            email: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Téléphone</Label>
                      <Input
                        value={restaurantForm.phone}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            phone: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>WhatsApp</Label>
                      <Input
                        value={restaurantForm.whatsapp}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            whatsapp: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Description</Label>
                      <Input
                        value={restaurantForm.description}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            description: e.target.value,
                          })
                        }
                        placeholder="Description de votre restaurant"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Adresse</Label>
                      <Input
                        value={restaurantForm.address}
                        onChange={(e) =>
                          setRestaurantForm({
                            ...restaurantForm,
                            address: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Réseaux Sociaux
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label>Facebook</Label>
                        <Input
                          value={restaurantForm.facebook}
                          onChange={(e) =>
                            setRestaurantForm({
                              ...restaurantForm,
                              facebook: e.target.value,
                            })
                          }
                          placeholder="https://facebook.com/..."
                        />
                      </div>
                      <div>
                        <Label>Instagram</Label>
                        <Input
                          value={restaurantForm.instagram}
                          onChange={(e) =>
                            setRestaurantForm({
                              ...restaurantForm,
                              instagram: e.target.value,
                            })
                          }
                          placeholder="https://instagram.com/..."
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label>Site Web</Label>
                        <Input
                          value={restaurantForm.website}
                          onChange={(e) =>
                            setRestaurantForm({
                              ...restaurantForm,
                              website: e.target.value,
                            })
                          }
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Couleurs du Thème
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <Label>Couleur Primaire</Label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={restaurantForm.primaryColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                primaryColor: e.target.value,
                              })
                            }
                            className="w-12 h-10 rounded-lg cursor-pointer"
                          />
                          <Input
                            value={restaurantForm.primaryColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                primaryColor: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Couleur Secondaire</Label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={restaurantForm.secondaryColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                secondaryColor: e.target.value,
                              })
                            }
                            className="w-12 h-10 rounded-lg cursor-pointer"
                          />
                          <Input
                            value={restaurantForm.secondaryColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                secondaryColor: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Couleur Accent</Label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={restaurantForm.accentColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                accentColor: e.target.value,
                              })
                            }
                            className="w-12 h-10 rounded-lg cursor-pointer"
                          />
                          <Input
                            value={restaurantForm.accentColor}
                            onChange={(e) =>
                              setRestaurantForm({
                                ...restaurantForm,
                                accentColor: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-6 border-t border-gray-200">
                    <Button
                      onClick={handleSaveRestaurant}
                      disabled={updateRestaurantMutation.isPending}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Abonnement
                </h2>

                {subscription ? (
                  <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900">
                        <strong>Plan actuel :</strong>{" "}
                        {subscription.plan === "free" && "Gratuit"}
                        {subscription.plan === "premium" && "Premium"}
                        {subscription.plan === "business" && "Business"}
                        {" "}({subscription.billingCycle === "monthly" ? "Mensuel" : "Annuel"})
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        {
                          name: "Gratuit",
                          price: "0 FCFA",
                          cycle: "monthly",
                          features: ["50 produits", "10 catégories", "QR Code"],
                        },
                        {
                          name: "Premium",
                          price: "19 000 FCFA",
                          cycle: "monthly",
                          features: [
                            "Produits illimités",
                            "Statistiques avancées",
                            "Support prioritaire",
                          ],
                        },
                        {
                          name: "Business",
                          price: "65 000 FCFA",
                          cycle: "monthly",
                          features: [
                            "Tout du Premium",
                            "Domaine personnalisé",
                            "Support dédié",
                          ],
                        },
                      ].map((plan) => (
                        <div
                          key={plan.name}
                          className={`border-2 rounded-lg p-6 ${
                            subscription.plan === plan.name.toLowerCase()
                              ? "border-orange-600 bg-orange-50"
                              : "border-gray-200"
                          }`}
                        >
                          <h3 className="text-lg font-bold text-gray-900 mb-2">
                            {plan.name}
                          </h3>
                          <p className="text-2xl font-bold text-orange-600 mb-4">
                            {plan.price}
                            <span className="text-sm text-gray-600">/mois</span>
                          </p>
                          <ul className="space-y-2 mb-6">
                            {plan.features.map((feature, i) => (
                              <li key={i} className="text-sm text-gray-700">
                                ✓ {feature}
                              </li>
                            ))}
                          </ul>
                          {subscription.plan === plan.name.toLowerCase() ? (
                            <Button disabled className="w-full">
                              Plan actuel
                            </Button>
                          ) : (
                            <Button
                              onClick={() =>
                                upgradeSubscriptionMutation.mutate({
                                  plan: plan.name.toLowerCase() as any,
                                  billingCycle: "monthly",
                                })
                              }
                              className="w-full bg-orange-600 hover:bg-orange-700"
                            >
                              Passer à {plan.name}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">Chargement...</p>
                )}
              </Card>
            </motion.div>
          </TabsContent>

          {/* Account Tab */}
          <TabsContent value="account">
            <motion.div variants={fadeInUp} initial="initial" animate="animate">
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Compte
                </h2>

                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-bold text-gray-900 mb-2">
                      Informations du Compte
                    </h3>
                    <p className="text-gray-700 mb-1">
                      <strong>Nom :</strong> {user.name || "Non défini"}
                    </p>
                    <p className="text-gray-700 mb-1">
                      <strong>Email :</strong> {user.email || "Non défini"}
                    </p>
                    <p className="text-gray-700">
                      <strong>Rôle :</strong> {user.role === "admin" ? "Administrateur" : "Utilisateur"}
                    </p>
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-bold text-gray-900 mb-4">
                      Actions du Compte
                    </h3>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={logout}
                      >
                        Déconnexion
                      </Button>
                      <Button
                        variant="destructive"
                        className="w-full justify-start"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer le compte
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
