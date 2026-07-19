import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, X, Save, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function Products() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("categories");
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  // Form states
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "", icon: "" });
  const [productForm, setProductForm] = useState({
    categoryId: 0,
    name: "",
    description: "",
    price: 0,
    promotionalPrice: 0,
    image: "",
    preparationTime: 0,
    calories: 0,
    ingredients: "",
    allergens: "",
    isNew: false,
    isPopular: false,
    isOutOfStock: false,
  });

  // Queries
  const categoriesQuery = trpc.category.list.useQuery();
  const productsQuery = trpc.product.list.useQuery();

  // Mutations
  const createCategoryMutation = trpc.category.create.useMutation({
    onSuccess: () => {
      toast.success("Catégorie créée");
      setCategoryForm({ name: "", description: "", icon: "" });
      setShowCategoryForm(false);
      categoriesQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const updateCategoryMutation = trpc.category.update.useMutation({
    onSuccess: () => {
      toast.success("Catégorie mise à jour");
      setEditingCategory(null);
      categoriesQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const deleteCategoryMutation = trpc.category.delete.useMutation({
    onSuccess: () => {
      toast.success("Catégorie supprimée");
      categoriesQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const createProductMutation = trpc.product.create.useMutation({
    onSuccess: () => {
      toast.success("Produit créé");
      setProductForm({
        categoryId: 0,
        name: "",
        description: "",
        price: 0,
        promotionalPrice: 0,
        image: "",
        preparationTime: 0,
        calories: 0,
        ingredients: "",
        allergens: "",
        isNew: false,
        isPopular: false,
        isOutOfStock: false,
      });
      setShowProductForm(false);
      productsQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const updateProductMutation = trpc.product.update.useMutation({
    onSuccess: () => {
      toast.success("Produit mis à jour");
      setEditingProduct(null);
      productsQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const deleteProductMutation = trpc.product.delete.useMutation({
    onSuccess: () => {
      toast.success("Produit supprimé");
      productsQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  if (!user) {
    navigate("/");
    return null;
  }

  const handleSaveCategory = () => {
    if (editingCategory) {
      updateCategoryMutation.mutate({
        id: editingCategory.id,
        ...categoryForm,
      });
    } else {
      createCategoryMutation.mutate(categoryForm);
    }
  };

  const handleSaveProduct = () => {
    if (!productForm.categoryId) {
      toast.error("Sélectionnez une catégorie");
      return;
    }
    if (!productForm.name) {
      toast.error("Entrez un nom de produit");
      return;
    }
    if (productForm.price <= 0) {
      toast.error("Entrez un prix valide");
      return;
    }

    if (editingProduct) {
      updateProductMutation.mutate({
        id: editingProduct.id,
        ...productForm,
      });
    } else {
      createProductMutation.mutate(productForm);
    }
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des Produits</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="categories">Catégories</TabsTrigger>
            <TabsTrigger value="products">Produits</TabsTrigger>
          </TabsList>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Catégories</h2>
              <Button
                onClick={() => {
                  setShowCategoryForm(true);
                  setEditingCategory(null);
                  setCategoryForm({ name: "", description: "", icon: "" });
                }}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle Catégorie
              </Button>
            </div>

            {/* Category Form */}
            {showCategoryForm && (
              <motion.div variants={fadeInUp} initial="initial" animate="animate">
                <Card className="p-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Nom de la catégorie</Label>
                      <Input
                        value={categoryForm.name}
                        onChange={(e) =>
                          setCategoryForm({ ...categoryForm, name: e.target.value })
                        }
                        placeholder="Ex: Pizzas, Burgers, Salades"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={categoryForm.description}
                        onChange={(e) =>
                          setCategoryForm({ ...categoryForm, description: e.target.value })
                        }
                        placeholder="Description optionnelle"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSaveCategory}
                        disabled={createCategoryMutation.isPending}
                        className="bg-orange-600 hover:bg-orange-700"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Enregistrer
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowCategoryForm(false)}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Categories List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoriesQuery.isLoading ? (
                <p className="text-gray-600">Chargement...</p>
              ) : categoriesQuery.data && categoriesQuery.data.length > 0 ? (
                categoriesQuery.data.map((category) => (
                  <motion.div key={category.id} variants={fadeInUp} initial="initial" animate="animate">
                    <Card className="p-4 hover:shadow-lg transition-shadow">
                      <h3 className="font-bold text-gray-900 mb-2">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mb-4">{category.description}</p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingCategory(category);
                            setCategoryForm({
                              name: category.name,
                              description: category.description || "",
                              icon: category.icon || "",
                            });
                            setShowCategoryForm(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteCategoryMutation.mutate({ id: category.id })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-600">Aucune catégorie</p>
              )}
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Produits</h2>
              <Button
                onClick={() => {
                  setShowProductForm(true);
                  setEditingProduct(null);
                  setProductForm({
                    categoryId: 0,
                    name: "",
                    description: "",
                    price: 0,
                    promotionalPrice: 0,
                    image: "",
                    preparationTime: 0,
                    calories: 0,
                    ingredients: "",
                    allergens: "",
                    isNew: false,
                    isPopular: false,
                    isOutOfStock: false,
                  });
                }}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouveau Produit
              </Button>
            </div>

            {/* Product Form */}
            {showProductForm && (
              <motion.div variants={fadeInUp} initial="initial" animate="animate">
                <Card className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Catégorie</Label>
                      <select
                        value={productForm.categoryId}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            categoryId: parseInt(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value={0}>Sélectionner une catégorie</option>
                        {categoriesQuery.data?.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label>Nom du produit</Label>
                      <Input
                        value={productForm.name}
                        onChange={(e) =>
                          setProductForm({ ...productForm, name: e.target.value })
                        }
                        placeholder="Ex: Pizza Margherita"
                      />
                    </div>
                    <div>
                      <Label>Prix (FCFA)</Label>
                      <Input
                        type="number"
                        step="1"
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            price: parseFloat(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Prix promotionnel (FCFA)</Label>
                      <Input
                        type="number"
                        step="1"
                        value={productForm.promotionalPrice}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            promotionalPrice: parseFloat(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Description</Label>
                      <Input
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({ ...productForm, description: e.target.value })
                        }
                        placeholder="Description du produit"
                      />
                    </div>
                    <div>
                      <Label>Temps de préparation (min)</Label>
                      <Input
                        type="number"
                        value={productForm.preparationTime}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            preparationTime: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Calories</Label>
                      <Input
                        type="number"
                        value={productForm.calories}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            calories: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Ingrédients</Label>
                      <Input
                        value={productForm.ingredients}
                        onChange={(e) =>
                          setProductForm({ ...productForm, ingredients: e.target.value })
                        }
                        placeholder="Ex: Tomate, Mozzarella, Basilic"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label>Allergènes</Label>
                      <Input
                        value={productForm.allergens}
                        onChange={(e) =>
                          setProductForm({ ...productForm, allergens: e.target.value })
                        }
                        placeholder="Ex: Gluten, Lactose"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={productForm.isNew}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isNew: e.target.checked })
                        }
                      />
                      <Label>Nouveau</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={productForm.isPopular}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isPopular: e.target.checked })
                        }
                      />
                      <Label>Populaire</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={productForm.isOutOfStock}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isOutOfStock: e.target.checked })
                        }
                      />
                      <Label>Épuisé</Label>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <Button
                      onClick={handleSaveProduct}
                      disabled={createProductMutation.isPending}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowProductForm(false)}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Products List */}
            <div className="space-y-4">
              {productsQuery.isLoading ? (
                <p className="text-gray-600">Chargement...</p>
              ) : productsQuery.data && productsQuery.data.length > 0 ? (
                productsQuery.data.map((product) => (
                  <motion.div key={product.id} variants={fadeInUp} initial="initial" animate="animate">
                    <Card className="p-4 hover:shadow-lg transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900">{product.name}</h3>
                          {product.description && (
                            <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                          )}
                          <div className="flex gap-2 mt-2">
                            <span className="text-lg font-bold text-orange-600">
                              {parseFloat(product.price.toString()).toFixed(0)} FCFA
                            </span>
                            {product.promotionalPrice && (
                              <span className="text-lg font-bold text-green-600 line-through">
                                {parseFloat(product.promotionalPrice.toString()).toFixed(0)} FCFA
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2 mt-2">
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
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingProduct(product);
                              setProductForm({
                                categoryId: product.categoryId,
                                name: product.name,
                                description: product.description || "",
                                price: parseFloat(product.price.toString()),
                                promotionalPrice: product.promotionalPrice ? parseFloat(product.promotionalPrice.toString()) : 0,
                                image: product.image || "",
                                preparationTime: product.preparationTime || 0,
                                calories: product.calories || 0,
                                ingredients: product.ingredients || "",
                                allergens: product.allergens || "",
                                isNew: product.isNew || false,
                                isPopular: product.isPopular || false,
                                isOutOfStock: product.isOutOfStock || false,
                              });
                              setShowProductForm(true);
                            }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteProductMutation.mutate({ id: product.id })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-600">Aucun produit</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
