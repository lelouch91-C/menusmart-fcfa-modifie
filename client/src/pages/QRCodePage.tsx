import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { QrCode, Download, Copy, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

export default function QRCodePage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedFormat, setSelectedFormat] = useState<"svg" | "png" | "pdf">("svg");

  // Queries
  const restaurantQuery = trpc.restaurant.me.useQuery();
  const qrCodesQuery = trpc.qrCode.list.useQuery();

  // Mutations
  const generateQRMutation = trpc.qrCode.generate.useMutation({
    onSuccess: () => {
      toast.success("QR Code généré avec succès");
      qrCodesQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  if (!user) {
    navigate("/");
    return null;
  }

  const restaurant = restaurantQuery.data;
  const qrCodes = qrCodesQuery.data || [];

  const handleGenerateQR = () => {
    generateQRMutation.mutate({ format: selectedFormat });
  };

  const handleDownload = (format: string) => {
    // In a real app, this would download the QR code
    toast.success(`Téléchargement du QR Code en ${format.toUpperCase()}`);
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("Lien copié dans le presse-papiers");
  };

  const menuUrl = `${window.location.origin}/menu?restaurantId=${restaurant?.id}`;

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
              <h1 className="text-2xl font-bold text-gray-900">QR Code</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          className="space-y-8"
        >
          {/* Generator Section */}
          <motion.div variants={fadeInUp}>
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Générer un QR Code
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left: QR Code Preview */}
                <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg p-8 border-2 border-dashed border-gray-300">
                  <QrCode className="w-32 h-32 text-orange-600 mb-4" />
                  <p className="text-center text-gray-600 mb-4">
                    Votre QR Code sera affiché ici
                  </p>
                  <p className="text-sm text-gray-500 text-center">
                    Format: {selectedFormat.toUpperCase()}
                  </p>
                </div>

                {/* Right: Options */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-4">
                      Format de téléchargement
                    </label>
                    <div className="space-y-2">
                      {(["svg", "png", "pdf"] as const).map((format) => (
                        <label key={format} className="flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition" style={{
                          borderColor: selectedFormat === format ? "#ff6b35" : "#e5e7eb",
                          backgroundColor: selectedFormat === format ? "#fff7ed" : "white",
                        }}>
                          <input
                            type="radio"
                            name="format"
                            value={format}
                            checked={selectedFormat === format}
                            onChange={(e) => setSelectedFormat(e.target.value as "svg" | "png" | "pdf")}
                            className="w-4 h-4"
                          />
                          <span className="font-semibold text-gray-900">
                            {format.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-600 ml-auto">
                            {format === "svg" && "Vectoriel (scalable)"}
                            {format === "png" && "Image (haute résolution)"}
                            {format === "pdf" && "Document (prêt à imprimer)"}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      URL du menu
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={menuUrl}
                        readOnly
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                      />
                      <Button
                        variant="outline"
                        onClick={() => handleCopy(menuUrl)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-900">
                      <strong>Conseil :</strong> Téléchargez votre QR Code en PDF pour l'imprimer directement. Vous pouvez le coller sur vos tables, menus papier ou affichages.
                    </p>
                  </div>

                  <Button
                    onClick={handleGenerateQR}
                    disabled={generateQRMutation.isPending}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white h-12 text-lg"
                  >
                    <QrCode className="w-5 h-5 mr-2" />
                    {generateQRMutation.isPending ? "Génération..." : "Générer QR Code"}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Recent QR Codes */}
          <motion.div variants={fadeInUp}>
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                QR Codes Récents
              </h2>

              {qrCodesQuery.isLoading ? (
                <p className="text-gray-600">Chargement...</p>
              ) : qrCodes.length > 0 ? (
                <div className="space-y-4">
                  {qrCodes.map((qr) => (
                    <div
                      key={qr.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          QR Code {qr.format.toUpperCase()}
                        </p>
                        <p className="text-sm text-gray-600">
                          Créé le {new Date(qr.createdAt).toLocaleDateString("fr-FR")}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {qr.scans || 0} scan{(qr.scans || 0) > 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(qr.format)}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Télécharger
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">
                  Aucun QR Code généré pour le moment. Créez-en un ci-dessus.
                </p>
              )}
            </Card>
          </motion.div>

          {/* Instructions */}
          <motion.div variants={fadeInUp}>
            <Card className="p-8 bg-gradient-to-br from-orange-50 to-yellow-50">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Comment utiliser votre QR Code
              </h2>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                    1
                  </div>
                  <p className="text-gray-700">
                    <strong>Téléchargez</strong> votre QR Code en PDF
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                    2
                  </div>
                  <p className="text-gray-700">
                    <strong>Imprimez</strong> le QR Code en haute résolution
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                    3
                  </div>
                  <p className="text-gray-700">
                    <strong>Placez</strong> le code sur vos tables, menus ou affichages
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                    4
                  </div>
                  <p className="text-gray-700">
                    <strong>Suivez</strong> les scans et statistiques en temps réel
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
