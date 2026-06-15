export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function calcInstallments(price: number, installments = 10, fee = 0.029): string {
  const monthly = price * (fee * Math.pow(1 + fee, installments)) / (Math.pow(1 + fee, installments) - 1);
  return `${installments}x de ${formatBRL(monthly)}`;
}

export function calcPixDiscount(price: number, discount = 0.1): number {
  return price * (1 - discount);
}

export function slugify(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: "Aguardando",
    paid: "Pago",
    processing: "Em processamento",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
  };
  return map[status] ?? status;
}

export function generatePixCode(total: number, orderId: string): string {
  const ref = orderId.replace(/[^A-Z0-9]/gi, "").slice(0, 25).toUpperCase();
  return `00020126580014BR.GOV.BCB.PIX0136${ref.padEnd(36, "0")}5204000053039865802BR5913FTLWEAR6009SAOPAULO62240520${ref.slice(0, 20).padEnd(20, "0")}63041234`;
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    pending: "text-yellow-400 bg-yellow-400/10",
    paid: "text-green-400 bg-green-400/10",
    processing: "text-blue-400 bg-blue-400/10",
    shipped: "text-purple-400 bg-purple-400/10",
    delivered: "text-emerald-400 bg-emerald-400/10",
    cancelled: "text-red-400 bg-red-400/10",
  };
  return map[status] ?? "text-gray-400 bg-gray-400/10";
}
