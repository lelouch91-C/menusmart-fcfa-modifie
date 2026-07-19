import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { QrCode, BarChart3, Users, ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, navigate] = useLocation();

  const handleDashboardClick = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      startLogin();
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <div className="bg-black rounded-lg p-1 flex items-center">
                <img src="/images/logo.png" alt="MenuSmart" className="h-10 w-auto object-contain" />
              </div>
            </motion.div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-gray-900 transition">
                Fonctionnalités
              </a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900 transition">
                Tarifs
              </a>
              <a href="#faq" className="text-gray-600 hover:text-gray-900 transition">
                FAQ
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Button variant="outline" onClick={() => navigate("/dashboard")}>
                    Dashboard
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => startLogin()}>
                    Connexion
                  </Button>
                  <Button onClick={() => startLogin()}>Inscription</Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden pb-4 border-t border-gray-100"
            >
              <a href="#features" className="block py-2 text-gray-600 hover:text-gray-900">
                Fonctionnalités
              </a>
              <a href="#pricing" className="block py-2 text-gray-600 hover:text-gray-900">
                Tarifs
              </a>
              <a href="#faq" className="block py-2 text-gray-600 hover:text-gray-900">
                FAQ
              </a>
              <div className="flex gap-2 mt-4">
                {isAuthenticated ? (
                  <Button
                    className="w-full"
                    onClick={() => navigate("/dashboard")}
                  >
                    Dashboard
                  </Button>
                ) : (
                  <>
                    <Button variant="outline" className="flex-1" onClick={() => startLogin()}>
                      Connexion
                    </Button>
                    <Button className="flex-1" onClick={() => startLogin()}>
                      Inscription
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-50 to-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          >
            {/* Left Content */}
            <motion.div variants={fadeInUp}>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Votre Menu Numérique en QR Code
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                MenuSmart permet aux restaurants de créer et gérer leur menu numérique accessible via QR Code. Aucune application à télécharger, juste un scan et le menu s'affiche.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={() => startLogin()}
                >
                  Commencer Gratuitement
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleDashboardClick}
                >
                  Voir la Démo
                </Button>
              </div>
            </motion.div>

            {/* Right Visual */}
            <motion.div
              variants={fadeInUp}
              className="relative h-96 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl flex items-center justify-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-center"
              >
                <QrCode className="w-32 h-32 text-orange-600 mx-auto mb-4" />
                <p className="text-gray-600 font-semibold">Scannez pour voir le menu</p>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-4">
              Fonctionnalités Puissantes
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-gray-600">
              Tout ce dont vous avez besoin pour gérer votre restaurant
            </motion.p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: QrCode,
                title: "Menu QR Code",
                description: "Générez votre QR Code et laissez vos clients scanner pour voir le menu",
              },
              {
                icon: BarChart3,
                title: "Statistiques en Temps Réel",
                description: "Suivez les visites et commandes en un coup d'œil",
              },
              {
                icon: Users,
                title: "Gestion Complète",
                description: "Gérez catégories, produits et horaires facilement",
              },
            ].map((feature, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="p-8 h-full hover:shadow-lg transition-shadow">
                  <feature.icon className="w-12 h-12 text-orange-600 mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-4">
              Plans Simples et Transparents
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-gray-600">
              Choisissez le plan qui correspond à vos besoins
            </motion.p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                name: "Gratuit",
                price: "0 FCFA",
                period: "/mois",
                features: [
                  "50 produits",
                  "QR Code",
                  "Menu public",
                ],
                cta: "Commencer",
                highlighted: false,
              },
              {
                name: "Premium",
                price: "19 000 FCFA",
                period: "/mois",
                features: [
                  "Produits illimités",
                  "Statistiques avancées",
                  "Support prioritaire",
                ],
                cta: "Essayer",
                highlighted: true,
              },
              {
                name: "Business",
                price: "65 000 FCFA",
                period: "/mois",
                features: [
                  "Tout du Premium",
                  "Intégration paiements (MTN/Orange Money)",
                  "Support dédié",
                ],
                cta: "Contacter",
                highlighted: false,
              },
            ].map((plan, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card
                  className={`p-8 h-full flex flex-col ${
                    plan.highlighted ? "ring-2 ring-orange-600 relative" : ""
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-orange-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Populaire
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center text-gray-600">
                        <span className="w-5 h-5 bg-orange-100 rounded-full mr-3 flex items-center justify-center">
                          <span className="w-2 h-2 bg-orange-600 rounded-full" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.highlighted
                        ? "bg-orange-600 hover:bg-orange-700 text-white"
                        : "border border-orange-600 text-orange-600 hover:bg-orange-50"
                    }`}
                    onClick={() => startLogin()}
                  >
                    {plan.cta}
                  </Button>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-4">
              Questions Fréquemment Posées
            </motion.h2>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="space-y-6"
          >
            {[
              {
                q: "Comment fonctionne MenuSmart ?",
                a: "Créez votre compte, ajoutez vos produits, générez un QR Code et imprimez-le. Les clients scannent le code pour voir votre menu.",
              },
              {
                q: "Puis-je intégrer les paiements ?",
                a: "Oui, les plans Premium et Business supportent l'intégration avec MTN Mobile Money et Orange Money.",
              },
            ].map((item, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{item.q}</h3>
                  <p className="text-gray-600">{item.a}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-orange-600 to-orange-700">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-white mb-4">
              Prêt à Transformer Votre Menu ?
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-orange-100 mb-8">
              Rejoignez des centaines de restaurants qui utilisent MenuSmart
            </motion.p>
            <motion.div variants={fadeInUp}>
              <Button
                size="lg"
                className="bg-white text-orange-600 hover:bg-orange-50"
                onClick={() => startLogin()}
              >
                Commencer Gratuitement
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/images/logo.png" alt="MenuSmart" className="h-10 w-auto object-contain" />
              </div>
              <p className="text-sm">La plateforme de menu numérique pour restaurants</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Produit</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition">Fonctionnalités</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Tarifs</a></li>
                <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Légal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Conditions</a></li>
                <li><a href="#" className="hover:text-white transition">Confidentialité</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>support@menusmart.app</li>
                <li>Yaoundé, Cameroun</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 MenuSmart. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
