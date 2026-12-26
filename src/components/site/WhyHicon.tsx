import { Factory, Ruler, ShieldCheck, Thermometer, Truck, Wrench } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const WHY = [
  { icon: Factory, title: "Own manufacturing", text: "Panels and doors are fabricated at our Greater Noida works, so dimensions, finishes and lead times stay under one roof." },
  { icon: Thermometer, title: "Built for the temperature", text: "Core thickness, gaskets, heaters and hardware are selected for chiller, freezer or blast-freezer duty, not picked from a single standard door." },
  { icon: Ruler, title: "Made to opening size", text: "Doors and panels are engineered to your site drawings, with custom clear openings and finishes." },
  { icon: Wrench, title: "Installation & service", text: "Pan-India installation, commissioning and spares for gaskets, rollers, heaters and automation." },
  { icon: ShieldCheck, title: "ISO 9001:2015", text: "A certified quality management system covers design, fabrication and dispatch." },
  { icon: Truck, title: "One accountable vendor", text: "Insulated envelope, doors and loading-bay equipment from a single team avoids interface gaps on site." },
];

export function WhyHicon() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {WHY.map(({ icon: Icon, title, text }) => (
        <Reveal key={title}>
          <div className="card card-hover h-full p-6">
            <Icon className="h-8 w-8 text-accent" />
            <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
