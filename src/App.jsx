import React, { useState, useEffect, useRef } from 'react';
import {
  Navigation,
  Settings as SettingsIcon,
  MapPin,
  Clock,
  ChevronRight,
  History as HistoryIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCcw,
  ArrowRightLeft,
  Wallet,
  ExternalLink,
  Calculator,
  ArrowLeft,
  Trash2,
  Timer,
  Lock,
  Unlock,
  Fuel,
  Minimize2,
  Maximize2,
  Smartphone,
  ShieldCheck,
  MessageCircle,
  Key
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- UTILS ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- CONSTANTS ---
const DEFAULT_SETTINGS = {
  t1Price: 0.72,
  t2Price: 0.87,
  flagDropT1: 1.63,
  flagDropT2: 1.95,
  isOLED: false,
  fontSize: 100, // 100% base
};

const FESTIVOS_ANDALUCIA_2026 = [
  '2026-12-08', '2026-12-25'
];

const MASTER_CODE = "TARIVILLA2026"; // El código que debes darle a tus amigos
const WHATSAPP_NUMBER = "34600554095"; // Tu WhatsApp real corregido

const TARIFF_INFO = {
  1: {
    name: 'Tarifa 1',
    description: 'Laborables (06:00 - 22:00)',
    color: 'bg-brand-main',
    textColor: 'text-brand-main'
  },
  2: {
    name: 'Tarifa 2',
    description: 'Noche y Festivos',
    color: 'bg-brand-slate',
    textColor: 'text-brand-text-secondary'
  }
};

// Helper para parsear números desde los ajustes (maneja comas y vacíos)
const safeParse = (val, fallback = 0) => {
  if (val === undefined || val === null || val === '') return fallback;
  const str = String(val).replace(',', '.');
  const num = parseFloat(str);
  return isNaN(num) ? fallback : num;
};

const getRateType = (date) => {
  try {
    if (!date || isNaN(date.getTime())) date = new Date();
    const day = date.getDay();
    const hour = date.getHours();
    const dateStr = date.toISOString().split('T')[0];

    const isWeekend = (day === 0 || day === 6);
    const isNight = (hour >= 22 || hour < 6);
    const isHoliday = FESTIVOS_ANDALUCIA_2026.includes(dateStr);

    return (isWeekend || isNight || isHoliday) ? 2 : 1;
  } catch (e) {
    console.error("Error calculating rate type", e);
    return 1;
  }
};

// --- COMPONENTS ---

const Header = ({ showBack, onBack, title }) => (
  <header className="w-full pt-4 pb-2 px-6 flex items-center justify-between">
    <div className="flex items-center gap-3">
      {showBack && (
        <button
          onClick={onBack}
          className="p-2.5 bg-brand-slate border border-brand-border rounded-brand-btn text-brand-text-primary active:scale-90 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
      <div className="flex flex-col text-left">
        <h1 className="text-xl font-black text-brand-text-primary tracking-tight uppercase leading-none">
          {title || 'TARIVILLA'}
        </h1>
        <p className="text-[8px] font-bold text-brand-main tracking-[0.1em] uppercase mt-0.5">
          TAXI VIA SEVILLA. PRECIO TRAYECTO
        </p>
      </div>
    </div>
    {!showBack && (
      <div className="bg-brand-main p-1.5 rounded-brand-btn shadow-lg shadow-brand-main/20">
        <Navigation className="text-brand-navy w-4 h-4" />
      </div>
    )}
  </header>
);

const App = () => {
  const [screen, setScreen] = useState('home');
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('taxi_premium_settings');
    const parsed = saved ? JSON.parse(saved) : {};
    return { ...DEFAULT_SETTINGS, ...parsed };
  });
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('taxi_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [routeData, setRouteData] = useState({
    origin: '',
    destination: '',
    distance: 0,
    total: 0,
    rateType: 1,
    timestamp: null
  });
  const [isSettingsLocked, setIsSettingsLocked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isManualTime, setIsManualTime] = useState(false);
  const [customDate, setCustomDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [customTime, setCustomTime] = useState(() => new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
  const [userCoords, setUserCoords] = useState(null);
  const [isActivated, setIsActivated] = useState(() => localStorage.getItem('tarivilla_activated') === 'true');
  const [activationInput, setActivationInput] = useState('');

  const [originAddress, setOriginAddress] = useState('');

  const fromRef = useRef(null);
  const toRef = useRef(null);

  const fetchLocation = () => {
    if (navigator.geolocation && window.google) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserCoords(`${lat},${lng}`);

          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results[0]) {
              setOriginAddress(results[0].formatted_address);
            } else {
              setOriginAddress("Mi ubicación actual");
            }
          });
        },
        (err) => {
          console.error("Error GPS:", err);
          setOriginAddress("Ubicación no disponible");
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  useEffect(() => {
    if (!isManualTime) {
      const checkRate = () => {
        const rate = getRateType(new Date());
        setRouteData(prev => ({ ...prev, rateType: rate }));
      };
      checkRate();
      const interval = setInterval(checkRate, 60000);
      return () => clearInterval(interval);
    } else {
      const selectedDate = new Date(`${customDate}T${customTime}`);
      setRouteData(prev => ({ ...prev, rateType: getRateType(selectedDate) }));
    }
  }, [isManualTime, customDate, customTime]);

  useEffect(() => {
    if (window.google && screen === 'home' && fromRef.current && toRef.current) {
      new window.google.maps.places.Autocomplete(fromRef.current, {
        componentRestrictions: { country: "es" },
        fields: ["formatted_address"]
      });
      new window.google.maps.places.Autocomplete(toRef.current, {
        componentRestrictions: { country: "es" },
        fields: ["formatted_address"]
      });
    }
  }, [screen]);

  useEffect(() => {
    if (fromRef.current) fromRef.current.value = originAddress || routeData.origin || '';
    if (toRef.current && routeData.destination) toRef.current.value = routeData.destination;
  }, [originAddress, routeData.origin, routeData.destination, screen]);

  const handleCalculate = () => {
    let origin = fromRef.current?.value;
    const dest = toRef.current?.value;
    if (!origin || !dest) return;

    if (origin === "Mi ubicación actual" && userCoords) {
      origin = userCoords;
    }

    setIsLoading(true);
    const service = new window.google.maps.DistanceMatrixService();
    service.getDistanceMatrix({
      origins: [origin],
      destinations: [dest],
      travelMode: window.google.maps.TravelMode.DRIVING,
    }, (response, status) => {
      setIsLoading(false);
      console.log("DistanceMatrix Response:", status, response);
      if (status === 'OK' && response.rows[0].elements[0].status === 'OK') {
        const distKm = response.rows[0].elements[0].distance.value / 1000;
        const targetDate = isManualTime ? new Date(`${customDate}T${customTime}`) : new Date();
        const rate = getRateType(targetDate);

        // Parseo seguro de los ajustes
        const kmPrice = safeParse(rate === 1 ? settings.t1Price : settings.t2Price, 0.72);
        const flagDrop = safeParse(rate === 1 ? settings.flagDropT1 : settings.flagDropT2, 1.63);

        // Fórmula oficial: Distancia * (Precio/KM * 2)
        // Aplicando Mínimo de Percepción (Bajada de bandera)
        const calculatedPrice = distKm * (kmPrice * 2);
        const totalAmount = Math.max(flagDrop, calculatedPrice);

        // Mostrar dirección real si existe, o el valor del input, o coordenadas
        const cleanOrigin = fromRef.current?.value || originAddress || origin;
        const newRoute = {
          origin: cleanOrigin,
          destination: dest,
          distance: distKm,
          total: totalAmount,
          rateType: rate,
          timestamp: targetDate.getTime()
        };

        setRouteData(newRoute);
        const updatedHistory = [newRoute, ...history].slice(0, 50);
        setHistory(updatedHistory);
        localStorage.setItem('taxi_history', JSON.stringify(updatedHistory));
        setScreen('result');
      } else {
        alert("Error al calcular la ruta. Marque un destino válido.");
      }
    });
  };

  const handleActivate = () => {
    if (activationInput.toUpperCase() === MASTER_CODE) {
      setIsActivated(true);
      localStorage.setItem('tarivilla_activated', 'true');
    } else {
      alert("Código incorrecto. Contacta con Juan Carlos.");
    }
  };

  if (!isActivated) {
    return (
      <div className={cn("h-screen w-full flex flex-col items-center justify-center px-8 text-center transition-all duration-500", settings.isOLED ? "bg-black" : "bg-brand-navy")} style={{ fontSize: `${(settings.fontSize / 100) * 16}px` }}>
        <div className="w-20 h-20 bg-brand-main/10 rounded-full flex items-center justify-center mb-6 border-2 border-brand-main/20 animate-pulse">
          <ShieldCheck className="w-10 h-10 text-brand-main" />
        </div>

        <h1 className="text-2xl font-black text-brand-text-primary uppercase mb-2">Acceso Restringido</h1>
        <p className="text-[0.9em] text-brand-text-secondary mb-8 leading-relaxed">
          Esta aplicación es de uso exclusivo privado.<br />Introduce el código de activación para continuar.
        </p>

        <div className="w-full max-w-xs space-y-4">
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-main" />
            <input
              type="text"
              placeholder="CÓDIGO DE ACTIVACIÓN"
              value={activationInput}
              onChange={(e) => setActivationInput(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-brand-slate/50 border border-brand-border rounded-brand-btn text-brand-text-primary font-black tracking-widest outline-none focus:border-brand-main"
            />
          </div>

          <button
            onClick={handleActivate}
            className="w-full py-4 bg-brand-main text-brand-navy rounded-brand-btn font-black uppercase shadow-lg active:scale-95 transition-all"
          >
            Activar Aplicación
          </button>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20Juan%20Carlos,%20necesito%20el%20codigo%20de%20activacion%20para%20TARIVILLA.`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-brand-text-secondary text-[0.8em] font-bold uppercase pt-4 hover:text-brand-main transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Solicitar Código
          </a>
        </div>

        <footer className="absolute bottom-8 text-[7px] text-brand-text-secondary/20 font-black uppercase tracking-widest">
          TARIVILLA SECURITY SYSTEM v1.0
        </footer>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-screen w-full max-w-lg mx-auto text-brand-text-primary font-sans flex flex-col overflow-hidden transition-all duration-500",
        settings.isOLED ? "bg-black" : "bg-brand-navy"
      )}
      style={{ fontSize: `${(settings.fontSize / 100) * 16}px` }}
    >

      {screen === 'home' && (
        <div className="flex flex-col h-full animate-in fade-in duration-300">
          <Header title="Tarivilla" />
          <main className="flex-1 px-6 mt-2 space-y-4 overflow-y-auto">
            <div className="glass p-5 border border-brand-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-3.5 bg-brand-main rounded-full" />
                  <h2 className="text-[1.1em] font-black uppercase tracking-widest text-left">Calcula el Precio</h2>
                  <button
                    onClick={() => {
                      if (fromRef.current) fromRef.current.value = '';
                      if (toRef.current) toRef.current.value = '';
                      setOriginAddress('');
                      setUserCoords('');
                    }}
                    className="ml-1 p-1.5 text-brand-text-secondary hover:text-brand-main active:scale-90 transition-all bg-brand-navy border border-brand-border rounded-lg flex items-center gap-1 group"
                    title="Limpiar ruta"
                  >
                    <RefreshCcw className="w-3 h-3 group-hover:text-brand-main" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsManualTime(!isManualTime)} className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-brand-btn text-[0.8em] font-black uppercase tracking-wider transition-all border", isManualTime ? "bg-brand-main text-brand-navy border-brand-main" : "bg-brand-slate text-brand-text-secondary border-brand-border")}>
                    <Timer className="w-2.5 h-2.5" />
                    <span>{isManualTime ? "Programado" : "Ahora"}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {isManualTime && (
                  <div className="grid grid-cols-2 gap-2 mb-2 animate-in slide-in-from-top-1 duration-200">
                    <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="bg-brand-navy/60 border border-brand-border text-brand-text-primary rounded-brand-btn p-2 text-[10px] font-bold outline-none" />
                    <input type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)} className="bg-brand-navy/60 border border-brand-border text-brand-text-primary rounded-brand-btn p-2 text-[10px] font-bold outline-none" />
                  </div>
                )}
                <div className="relative group">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-[1.2em] h-[1.2em] text-brand-main" />
                  <input
                    ref={fromRef}
                    placeholder="Origen"
                    onFocus={(e) => {
                      e.target.value = '';
                      setOriginAddress('');
                    }}
                    onChange={(e) => setOriginAddress(e.target.value)}
                    className="w-full pl-10 pr-12 py-3.5 bg-brand-navy/50 border border-brand-border rounded-brand-btn focus:border-brand-main outline-none text-[1em] font-bold"
                  />
                  <button onClick={fetchLocation} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-brand-text-secondary hover:text-brand-main transition-colors">
                    <Navigation className="w-[1em] h-[1em]" />
                  </button>
                </div>
                <div className="flex justify-center -my-3 relative z-10">
                  <div className="p-1.5 bg-brand-navy border-2 border-brand-navy rounded-full">
                    <ArrowRightLeft className="w-3 h-3 text-brand-text-secondary rotate-90" />
                  </div>
                </div>
                <div className="relative">
                  <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-[1.2em] h-[1.2em] text-brand-main" />
                  <input
                    ref={toRef}
                    placeholder="Destino"
                    onFocus={(e) => e.target.value = ''}
                    className="w-full pl-10 pr-4 py-3.5 bg-brand-navy/50 border border-brand-border rounded-brand-btn focus:border-brand-main outline-none text-[1em] font-bold"
                  />
                </div>
                <button onClick={handleCalculate} disabled={isLoading} className="w-full mt-2 py-4 bg-brand-main text-brand-navy rounded-brand-btn font-black uppercase text-[1em] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
                  {isLoading ? <RefreshCcw className="animate-spin w-4 h-4" /> : "Calcular Precio"}
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.open('https://www.geoportalgasolineras.es/', '_blank')}
                className="flex-1 glass p-3 flex flex-col items-center gap-1 border border-brand-border hover:bg-brand-slate/40 transition-all group"
              >
                <Fuel className="w-4 h-4 text-brand-text-secondary group-hover:text-brand-main" />
                <span className="text-[0.8em] font-black uppercase text-brand-text-secondary truncate">Gasolineras</span>
              </button>
              <button onClick={() => setScreen('history')} className="flex-1 glass p-3 flex flex-col items-center gap-1 border border-brand-border hover:bg-brand-slate/40 transition-all group">
                <HistoryIcon className="w-4 h-4 text-brand-text-secondary group-hover:text-brand-main" />
                <span className="text-[0.8em] font-black uppercase text-brand-text-secondary group-hover:text-brand-text-primary">Historial</span>
              </button>
              <button onClick={() => setScreen('settings')} className="flex-1 glass p-3 flex flex-col items-center gap-1 border border-brand-border hover:bg-brand-slate/40 transition-all group">
                <SettingsIcon className="w-4 h-4 text-brand-text-secondary group-hover:text-brand-main" />
                <span className="text-[0.8em] font-black uppercase text-brand-text-secondary group-hover:text-brand-text-primary">Ajustes</span>
              </button>
            </div>
          </main>
        </div>
      )}

      {screen === 'result' && (
        <div className="flex flex-col h-full animate-in slide-in-from-right duration-300">
          <Header showBack onBack={() => setScreen('home')} title="Presupuesto" />
          <main className="flex-1 px-6 mt-2 space-y-4 overflow-y-auto">
            <div className="glass p-6 border border-brand-border text-center overflow-hidden">
              <span className="text-[8px] font-black text-brand-text-secondary uppercase tracking-[0.2em] mb-2 block">Importe Estimado</span>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="text-6xl font-black text-brand-text-primary tracking-tighter">
                  {routeData.total.toFixed(2).replace('.', ',')}
                </span>
                <span className="text-2xl font-black text-brand-main">€</span>
              </div>
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-brand-border/50">
                <div className="text-left space-y-0.5">
                  <span className="text-[0.8em] font-bold text-brand-text-secondary uppercase">Distancia</span>
                  <p className="text-[1.3em] font-black">{routeData.distance.toFixed(1).replace('.', ',')} <span className="text-[0.6em] text-brand-text-secondary">KM</span></p>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-[0.8em] font-bold text-brand-text-secondary uppercase">Tarifa</span>
                  <p className="text-[1.3em] font-black text-brand-main">T{routeData.rateType}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-left">
                <div className="flex gap-2">
                  <div className="w-1 h-1 rounded-full bg-brand-main mt-1.5" />
                  <p className="text-[10px] text-brand-text-secondary truncate">{routeData.origin}</p>
                </div>
                <div className="flex gap-2">
                  <div className="w-1 h-1 rounded-full bg-status-error mt-1.5" />
                  <p className="text-[10px] text-brand-text-secondary truncate">{routeData.destination}</p>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-brand-text-secondary">
                  <Clock className="w-2.5 h-2.5" />
                  <span className="text-[0.9em] font-bold uppercase">{new Date(routeData.timestamp).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}&travelmode=driving`, '_blank')} className="w-full py-4 bg-brand-main text-brand-navy rounded-brand-btn font-black uppercase text-[1em] shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all">
                <MapPin className="w-4 h-4" />
                <span>Empezar Navegación</span>
              </button>
            </div>
          </main>
        </div>
      )}

      {screen === 'history' && (
        <div className="flex flex-col h-full animate-in fade-in duration-300">
          <Header showBack onBack={() => setScreen('home')} title="Historial" />
          <main className="flex-1 px-6 mt-2 pb-4 overflow-y-auto">
            <div className="flex justify-between items-center mb-4 px-1">
              <div className="flex items-center gap-2 text-left">
                <div className="w-1 h-3 bg-brand-main rounded-full" />
                <h3 className="text-[9px] font-black uppercase tracking-widest text-brand-text-secondary">Recientes</h3>
              </div>
              <button onClick={() => { setHistory([]); localStorage.removeItem('taxi_history'); }} className="text-[8px] font-black text-status-error uppercase tracking-widest flex items-center gap-1">
                <Trash2 className="w-2.5 h-2.5" />
                Limpiar
              </button>
            </div>
            {history.length === 0 ? (
              <div className="glass p-8 text-center border border-brand-border">
                <p className="text-[10px] text-brand-text-secondary font-bold">Sin registros.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item, idx) => (
                  <div key={idx} className="glass p-3.5 border border-brand-border flex items-center gap-3 active:scale-95 transition-all text-left" onClick={() => { setRouteData(item); setScreen('result'); }}>
                    <div className="w-10 h-10 bg-brand-navy rounded-brand-btn flex flex-col items-center justify-center border border-brand-border shrink-0">
                      <span className="text-sm font-black text-brand-main leading-none">
                        {typeof item.total === 'number' && !isNaN(item.total) ? item.total.toFixed(0) : '0'}
                      </span>
                      <span className="text-[6px] font-bold text-brand-text-secondary">€</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-[8px] font-black text-brand-text-primary px-1 bg-brand-slate rounded">T{item.rateType}</span>
                        <span className="text-[8px] text-brand-text-secondary truncate">{new Date(item.timestamp).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit' })}</span>
                      </div>
                      <p className="text-[10px] font-black truncate">
                        {(item.origin || '').split(',')[0] || 'Origen'} → {(item.destination || '').split(',')[0] || 'Destino'}
                      </p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-brand-text-secondary" />
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      )}

      {screen === 'settings' && (
        <div className="flex flex-col h-full animate-in slide-in-from-bottom duration-300">
          <Header showBack onBack={() => setScreen('home')} title="Precios" />
          <main className="flex-1 px-6 mt-2 pb-4 overflow-y-auto">
            <div className="glass p-5 border border-brand-border">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-left">
                  <div className="w-1 h-3.5 bg-brand-main rounded-full" />
                  <h2 className="text-[10px] font-black uppercase tracking-widest text-left">Tasas Oficiales</h2>
                </div>
                <button onClick={() => setIsSettingsLocked(!isSettingsLocked)} className={cn("p-2 rounded-brand-btn transition-all shadow-md", isSettingsLocked ? "bg-brand-navy text-brand-text-secondary" : "bg-brand-main text-brand-navy")}>
                  {isSettingsLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="space-y-1.5 text-left">
                {[{ id: 't1Price', label: 'T1 KM' }, { id: 't2Price', label: 'T2 KM' }, { id: 'flagDropT1', label: 'T1 Bajada' }, { id: 'flagDropT2', label: 'T2 Bajada' }].map(field => (
                  <div key={field.id} className="flex items-center justify-between py-2 border-b border-brand-border/30 last:border-0 hover:bg-brand-slate/20 px-2 rounded-brand-btn transition-colors">
                    <span className="text-[0.9em] font-black text-brand-text-secondary uppercase">{field.label}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={isSettingsLocked}
                        value={settings[field.id]}
                        onChange={(e) => {
                          let val = e.target.value;
                          // Solo permitimos números, puntos o comas
                          val = val.replace(/[^0-9.,]/g, '');
                          const newS = { ...settings, [field.id]: val };
                          setSettings(newS);
                          localStorage.setItem('taxi_premium_settings', JSON.stringify(newS));
                        }}
                        className="bg-brand-navy border border-brand-border/50 rounded-lg px-2 py-2 text-right w-24 text-[1.1em] font-black text-brand-text-primary outline-none focus:border-brand-main shadow-inner"
                      />
                      <span className="text-[0.9em] font-bold text-brand-text-secondary">€</span>
                    </div>
                  </div>
                ))}

                {/* OLED Toggle */}
                <div className="flex items-center justify-between py-2 border-b border-brand-border/30 px-2">
                  <span className="text-[0.9em] font-black text-brand-text-secondary uppercase">Brillo OLED</span>
                  <button
                    onClick={() => {
                      const newS = { ...settings, isOLED: !settings.isOLED };
                      setSettings(newS);
                      localStorage.setItem('taxi_premium_settings', JSON.stringify(newS));
                    }}
                    className={cn(
                      "p-1.5 rounded-full transition-all",
                      settings.isOLED ? "bg-brand-main text-brand-navy" : "bg-brand-slate text-brand-text-secondary"
                    )}
                  >
                    <Smartphone className="w-3 h-3" />
                  </button>
                </div>

                {/* Font Size Selector */}
                <div className="flex items-center justify-between py-2 px-2">
                  <span className="text-[0.9em] font-black text-brand-text-secondary uppercase">Tamaño Letra</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const newS = { ...settings, fontSize: Math.max(80, settings.fontSize - 5) };
                        setSettings(newS);
                        localStorage.setItem('taxi_premium_settings', JSON.stringify(newS));
                      }}
                      className="p-1.5 bg-brand-slate border border-brand-border rounded-lg text-brand-text-secondary"
                    >
                      <Minimize2 className="w-3 h-3" />
                    </button>
                    <span className="text-[1em] font-black w-8 text-center">{settings.fontSize}%</span>
                    <button
                      onClick={() => {
                        const newS = { ...settings, fontSize: Math.min(130, settings.fontSize + 5) };
                        setSettings(newS);
                        localStorage.setItem('taxi_premium_settings', JSON.stringify(newS));
                      }}
                      className="p-1.5 bg-brand-slate border border-brand-border rounded-lg text-brand-text-secondary"
                    >
                      <Maximize2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      <footer className="py-4 text-center text-brand-text-secondary/20 text-[7px] font-black uppercase tracking-[0.3em] shrink-0">
        Juan Carlos Membrive • TARIVILLA <br />
        CALIDAD TÉCNICA SIN COMPROMISO
      </footer>
    </div>
  );
};

export default App;
