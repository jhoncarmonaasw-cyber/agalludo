import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50">
      <div className="text-center space-y-6 p-8">
        <div className="flex justify-center text-yellow-500 mb-4">
          <AlertTriangle className="h-24 w-24" />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-gray-900">
          404 - Página no encontrada
        </h1>
        
        <p className="text-xl text-gray-600 max-w-md mx-auto">
          ¡Ups! Parece que los dados rodaron demasiado lejos y esta página no existe.
        </p>

        <Link href="/">
          <Button size="lg" className="mt-8">
            Volver al Inicio
          </Button>
        </Link>
      </div>
    </div>
  );
}
