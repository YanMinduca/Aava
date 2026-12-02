import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { dataUrlToFile, renderTicketPng, ticketFileName } from "@/lib/ticket-image";

export type ShownTicket = { code: string; holderName: string; shortCode: string; lotName: string };

/** Ingresso pronto para salvar/enviar: imagem com o nome do dono e o QR code. */
export function TicketImageDialog({
  shown,
  eventTitle,
  eventDate,
  onClose,
}: {
  shown: ShownTicket | null;
  eventTitle: string;
  eventDate: string;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setUrl("");
    setFailed(false);
    if (!shown) return;
    let cancelled = false;
    renderTicketPng({
      code: shown.code,
      holderName: shown.holderName,
      eventTitle,
      eventDate,
      shortCode: shown.shortCode,
      lotName: shown.lotName,
    })
      .then((u) => !cancelled && setUrl(u))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [shown, eventTitle, eventDate]);

  const filename = ticketFileName(shown?.holderName ?? "");

  async function share() {
    try {
      const file = await dataUrlToFile(url, filename);
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `Ingresso — ${eventTitle}` });
        return;
      }
      toast.info("Este aparelho não abre o compartilhamento. Use “Salvar imagem” e envie a foto pelo WhatsApp.");
    } catch (e) {
      // Fechar o menu de compartilhar não é erro.
      if (!(e instanceof DOMException && e.name === "AbortError")) toast.error("Não foi possível compartilhar. Use “Salvar imagem”.");
    }
  }

  return (
    <Dialog open={!!shown} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ingresso de {shown?.holderName}</DialogTitle>
          <DialogDescription>Salve a imagem e envie para a pessoa. O QR code é lido na entrada do evento.</DialogDescription>
        </DialogHeader>
        {failed ? (
          <p className="text-sm text-destructive">Não foi possível gerar a imagem. Tente de novo.</p>
        ) : url ? (
          <img src={url} alt={`Ingresso de ${shown?.holderName}`} className="mx-auto w-full max-w-xs rounded-lg border" data-testid="invite-ticket-image" />
        ) : (
          <div className="mx-auto aspect-[900/1340] w-full max-w-xs animate-pulse rounded-lg bg-muted" />
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild disabled={!url}>
            <a href={url || undefined} download={filename} aria-disabled={!url}>
              <Download className="h-4 w-4" /> Salvar imagem
            </a>
          </Button>
          <Button type="button" variant="outline" disabled={!url} onClick={share}>
            <Share2 className="h-4 w-4" /> Compartilhar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
