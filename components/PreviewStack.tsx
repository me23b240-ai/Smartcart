"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { getPlatformMeta } from "@/lib/platforms";

interface StackItem {
  name: string;
  quantity: string;
  platform: string;
  price: number;
  eta: number;
}

const POOL: StackItem[] = [
  { name: "Amul Taaza Toned Milk", quantity: "500 ml", platform: "blinkit", price: 34, eta: 12 },
  { name: "Britannia White Bread", quantity: "400 g", platform: "zepto", price: 42, eta: 10 },
  { name: "India Gate Basmati Rice", quantity: "1 kg", platform: "amazon", price: 137, eta: 82 },
  { name: "Farm Fresh White Eggs", quantity: "6 pcs", platform: "instamart", price: 45, eta: 18 },
  { name: "Fortune Sunflower Oil", quantity: "1 L", platform: "blinkit", price: 157, eta: 15 },
  { name: "Bru Instant Coffee", quantity: "100 g", platform: "zepto", price: 190, eta: 20 },
  { name: "Tata Sampann Toor Dal", quantity: "1 kg", platform: "amazon", price: 150, eta: 90 },
];

interface CardRecord {
  id: number;
  item: StackItem;
}

const SLOT_STYLES = [
  { rotate: 2, y: 0, scale: 1, z: 3 },
  { rotate: -3, y: 20, scale: 0.96, z: 2 },
  { rotate: 6, y: 40, scale: 0.92, z: 1 },
];

export default function PreviewStack() {
  const idCounter = useRef(3);
  const poolCursor = useRef(3);

  const [cards, setCards] = useState<CardRecord[]>([
    { id: 0, item: POOL[0] },
    { id: 1, item: POOL[1] },
    { id: 2, item: POOL[2] },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCards((prev) => {
        const [front, mid] = prev; // back card is retired
        const newCard: CardRecord = {
          id: idCounter.current++,
          item: POOL[poolCursor.current % POOL.length],
        };
        poolCursor.current++;
        return [newCard, front, mid];
      });
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-[400px] w-full flex items-center justify-center">
      {cards.map((card, i) => {
        const meta = getPlatformMeta(card.item.platform);
        const slot = SLOT_STYLES[i];
        const isEntering = i === 0;

        return (
          <div
            key={card.id}
            className={`absolute w-80 rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-900/5 p-6 ${
              isEntering ? "animate-pop-in" : "transition-all duration-700 ease-out"
            }`}
            style={{
              zIndex: slot.z,
              transform: `translateY(${slot.y}px) scale(${slot.scale}) rotate(${slot.rotate}deg)`,
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              {meta.logo && (
                <span className="relative w-8 h-8 rounded-md overflow-hidden border border-gray-100 shrink-0">
                  <Image src={meta.logo} alt={meta.label} fill sizes="32px" className="object-cover" />
                </span>
              )}
              <span className="text-base font-semibold text-gray-900">{meta.label}</span>
              <span
                className="ml-auto w-2 h-2 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
            </div>
            <p className="text-lg font-medium text-gray-900 leading-snug">{card.item.name}</p>
            <p className="text-sm text-gray-400 mt-1">{card.item.quantity}</p>
            <div className="flex items-baseline justify-between mt-5 pt-4 border-t border-gray-50">
              <span className="text-3xl font-bold text-gray-900 tabular-nums">
                ₹{card.item.price}
              </span>
              <span className="text-sm text-gray-400">{card.item.eta} min</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}