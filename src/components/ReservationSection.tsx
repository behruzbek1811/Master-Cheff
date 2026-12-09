import { CalendarCheck2, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Reservation, SeatingZone } from '../types';

interface ReservationSectionProps {
  reservations: Reservation[];
  onCreateReservation: (reservation: Reservation) => void;
}

const TIME_SLOTS = [
  '12:30',
  '13:30',
  '15:00',
  '17:30',
  '18:30',
  '19:30',
  '20:30',
  '21:30',
];

const SEATING_ZONES: SeatingZone[] = [
  'Asosiy zal',
  'Deraza yonida',
  'Yopiq kabina',
  'Yozgi ayvon',
];

export default function ReservationSection({
  reservations,
  onCreateReservation,
}: ReservationSectionProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [zone, setZone] = useState<SeatingZone>('Deraza yonida');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [occasionNote, setOccasionNote] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [latestTicket, setLatestTicket] = useState<Reservation | null>(
    reservations[0] || null,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = customerName.trim();
    const digitsOnly = customerPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setErrorMessage('Iltimos, ismingizni kiriting.');
      return;
    }
    if (digitsOnly.length < 9) {
      setErrorMessage('Iltimos, bog‘lanish uchun to‘g‘ri telefon raqamini kiriting.');
      return;
    }

    const codeNumber = Math.floor(1000 + Math.random() * 9000);
    const reservation: Reservation = {
      code: `BR-${codeNumber}`,
      createdAt: new Date().toISOString(),
      date,
      time,
      guests,
      zone,
      customerName: cleanName,
      customerPhone: customerPhone.trim(),
      occasionNote: occasionNote.trim(),
    };

    onCreateReservation(reservation);
    setLatestTicket(reservation);
    setOccasionNote('');
  };

  return (
    <section id="band-qilish" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Atmosphere & Info */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#9C6B30]">
              Stol band qilish · Oldindan ro‘yxat
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
              Kechki ovqat uchun stolingizni band qiling
            </h2>
            <p className="text-sm leading-relaxed text-[#57534E] sm:text-base">
              Oilaviy uchrashuv, romantik kechki ovqat yoki ishbilarmonlik suhbati uchun
              o‘zingizga ma’qul zal hududini tanlang. Band qilingan stol belgilangan vaqtdan
              20 daqiqa davomida sizni kutadi.
            </p>
          </div>

          <div className="space-y-3 border-t border-[rgba(28,25,23,0.09)] pt-6 text-sm">
            <div className="flex justify-between">
              <span className="text-[#57534E]">Manzil</span>
              <span className="font-medium text-[#1C1917]">
                Amir Temur shoh ko‘chasi, 48
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">Qabul telefoni</span>
              <span className="font-mono font-medium tabular-nums text-[#1C1917]">
                +998 71 200 48 48
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">Kechki xizmat</span>
              <span className="font-mono font-medium tabular-nums text-[#1C1917]">
                11:00 – 23:30
              </span>
            </div>
          </div>
        </div>

        {/* Right column: Interactive Booking Form / Confirmed Ticket */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[rgba(28,25,23,0.1)] bg-white p-6 sm:p-8">
            {latestTicket ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-[rgba(28,25,23,0.09)] pb-5">
                  <div>
                    <p className="text-xs font-medium text-[#7A2426]">
                      Tasdiqlangan bron
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                      Stolingiz muvaffaqiyatli band qilindi
                    </h3>
                  </div>
                  <CalendarCheck2 className="h-6 w-6 shrink-0 text-[#7A2426]" />
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-lg bg-[#FAF7F2] p-4 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#57534E]">Bron kodi</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#1C1917]">
                      #{latestTicket.code}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#57534E]">Sana va vaqt</p>
                    <p className="mt-0.5 font-mono font-medium tabular-nums text-[#1C1917]">
                      {latestTicket.date} · {latestTicket.time}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#57534E]">Mehmonlar</p>
                    <p className="mt-0.5 font-mono font-medium tabular-nums text-[#1C1917]">
                      {latestTicket.guests} kishi
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#57534E]">Zal hududi</p>
                    <p className="mt-0.5 font-medium text-[#1C1917]">{latestTicket.zone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#57534E]">Mehmon</p>
                    <p className="mt-0.5 font-medium text-[#1C1917]">
                      {latestTicket.customerName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#57534E]">Telefon</p>
                    <p className="mt-0.5 font-mono text-xs text-[#1C1917]">
                      {latestTicket.customerPhone}
                    </p>
                  </div>
                </div>

                {latestTicket.occasionNote && (
                  <p className="text-xs text-[#57534E]">
                    <span className="font-medium text-[#1C1917]">Qo‘shimcha istak:</span>{' '}
                    {latestTicket.occasionNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setLatestTicket(null)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-[#7A2426] px-5 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5E1B1D]"
                  >
                    Yana stol band qilish
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="res-date"
                      className="mb-1.5 block text-xs font-medium text-[#57534E]"
                    >
                      Sana
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={todayStr}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 font-mono text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-time"
                      className="mb-1.5 block text-xs font-medium text-[#57534E]"
                    >
                      Vaqt
                    </label>
                    <select
                      id="res-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 font-mono text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#57534E]">
                      Mehmonlar soni
                    </span>
                    <div className="flex h-11 items-center justify-between rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-2">
                      <button
                        type="button"
                        aria-label="Mehmonlar sonini kamaytirish"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#1C1917] hover:bg-white"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-mono text-sm font-medium tabular-nums text-[#1C1917]">
                        {guests} kishi
                      </span>
                      <button
                        type="button"
                        aria-label="Mehmonlar sonini oshirish"
                        onClick={() => setGuests((g) => Math.min(12, g + 1))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#1C1917] hover:bg-white"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Seating Zone */}
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-[#57534E]">
                    Zal hududini tanlang
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {SEATING_ZONES.map((z) => {
                      const active = zone === z;
                      return (
                        <button
                          key={z}
                          type="button"
                          onClick={() => setZone(z)}
                          className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'border-[#7A2426] bg-[#7A2426] text-[#FAF7F2]'
                              : 'border-[rgba(28,25,23,0.14)] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#F2ECE4]'
                          }`}
                        >
                          {z}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Details */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="mb-1.5 block text-xs font-medium text-[#57534E]"
                    >
                      Ismingiz *
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Dilnoza"
                      className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-phone"
                      className="mb-1.5 block text-xs font-medium text-[#57534E]"
                    >
                      Telefon raqam *
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 font-mono text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-note"
                    className="mb-1.5 block text-xs font-medium text-[#57534E]"
                  >
                    Maxsus istaklar (ixtiyoriy)
                  </label>
                  <input
                    id="res-note"
                    type="text"
                    value={occasionNote}
                    onChange={(e) => setOccasionNote(e.target.value)}
                    placeholder="Masalan: tug‘ilgan kun, bolalar o‘rindig‘i kerak..."
                    className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#7A2426]/30 bg-[#7A2426]/8 px-3.5 py-2.5 text-xs font-medium text-[#7A2426]"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#7A2426] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5E1B1D]"
                >
                  Stol band qilishni tasdiqlash
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
