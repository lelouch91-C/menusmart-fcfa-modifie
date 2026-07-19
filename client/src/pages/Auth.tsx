import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { ChefHat, ArrowLeft, Mail, Lock, User } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function Auth() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  if (isAuthenticated) {
    navigate("/dashboard");
    return null;
  }

  const handleLogin = async () => {
    setIsLoading(true);
    startLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center px-4">
      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Retour</span>
      </button>

      <motion.div
        initial="initial"
        animate="animate"
        variants={{
          animate: {
            transition: {
              staggerChildren: 0.1,
              delayChildren: 0.2,
            },
          },
        }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <motion.div variants={fadeInUp} className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ChefHat className="w-8 h-8 text-orange-600" />
            <span className="text-2xl font-bold text-gray-900">MenuSmart</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenue
          </h1>
          <p className="text-gray-600">
            Connectez-vous ou créez votre compte restaurant
          </p>
        </motion.div>

        {/* Auth Card */}
        <motion.div variants={fadeInUp}>
          <Card className="p-8">
            <div className="space-y-6">
              {/* OAuth Login */}
              <div>
                <Button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white h-12 text-lg"
                >
                  {isLoading ? "Connexion en cours..." : "Se connecter avec Manus"}
                </Button>
                <p className="text-center text-sm text-gray-600 mt-4">
                  Sécurisé par Manus OAuth
                </p>
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-600">ou</span>
                </div>
              </div>

              {/* Demo Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Mode Démo :</strong> Vous pouvez explorer l'application sans créer de compte. Cliquez sur "Se connecter avec Manus" pour commencer.
                </p>
              </div>

              {/* Features */}
              <div className="space-y-3 pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="w-2 h-2 bg-orange-600 rounded-full" />
                  </div>
                  <p className="text-sm text-gray-700">
                    <strong>Gratuit pour commencer</strong> - Aucune carte de crédit requise
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="w-2 h-2 bg-orange-600 rounded-full" />
                  </div>
                  <p className="text-sm text-gray-700">
                    <strong>Accès immédiat</strong> - Commencez à créer votre menu tout de suite
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="w-2 h-2 bg-orange-600 rounded-full" />
                  </div>
                  <p className="text-sm text-gray-700">
                    <strong>Sécurisé</strong> - Vos données sont protégées par Manus
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div variants={fadeInUp} className="text-center mt-8 text-sm text-gray-600">
          <p>
            En vous connectant, vous acceptez nos{" "}
            <a href="#" className="text-orange-600 hover:underline">
              conditions d'utilisation
            </a>
            {" "}et notre{" "}
            <a href="#" className="text-orange-600 hover:underline">
              politique de confidentialité
            </a>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
