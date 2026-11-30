"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Download, RefreshCw, Share, WifiOff, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

const DISMISS_KEY = "ff_pwa_dismissed_at"

/** Registers `/sw.js`, manages standalone install prompt (Android + iOS hint), and handles offline/update banners */
export function PwaProvider() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [iosTip, setIosTip] = useState(false)
  const [offline, setOffline] = useState(false)
  const [updateReady, setUpdateReady] = useState<ServiceWorker | null>(null)
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    const syncNet = () => setOffline(!navigator.onLine)
    syncNet()
    window.addEventListener("online", syncNet)
    window.addEventListener("offline", syncNet)

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) setUpdateReady(reg.waiting)
          reg.addEventListener("updatefound", () => {
            const next = reg.installing
            if (!next) return
            next.addEventListener("statechange", () => {
              if (next.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateReady(next)
              }
            })
          })
        })
        .catch(() => { /* SW disabled or blocked */ })
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    if (standalone) {
      return () => {
        window.removeEventListener("online", syncNet)
        window.removeEventListener("offline", syncNet)
      }
    }

    const lastDismissed = Number(window.localStorage.getItem(DISMISS_KEY) || "0")
    const recentlyDismissed = Date.now() - lastDismissed < 1000 * 60 * 60 * 24 * 3

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      if (!recentlyDismissed) setDismissed(false)
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall)

    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent)
    const isSafari = /safari/i.test(window.navigator.userAgent) && !/crios|fxios|edgios/i.test(window.navigator.userAgent)
    let iosTimer: ReturnType<typeof setTimeout> | undefined
    if (isIos && isSafari && !recentlyDismissed) {
      iosTimer = setTimeout(() => {
        setIosTip(true)
        setDismissed(false)
      }, 2500)
    }

    return () => {
      window.removeEventListener("online", syncNet)
      window.removeEventListener("offline", syncNet)
      window.removeEventListener("beforeinstallprompt", onBeforeInstall)
      if (iosTimer) clearTimeout(iosTimer)
    }
  }, [])

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const res = await deferred.userChoice
    if (res.outcome === "accepted") setDismissed(true)
    setDeferred(null)
  }

  const dismiss = () => {
    setDismissed(true)
    try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch { /* ignore */ }
  }

  const applyUpdate = () => {
    if (!updateReady) return
    updateReady.postMessage({ type: "SKIP_WAITING" })
    window.location.reload()
  }

  return (
    <>
      {offline && (
        <div role="status" className="no-print fixed top-0 inset-x-0 z-[70] flex items-center justify-center gap-2 bg-navy px-4 py-2 text-xs font-semibold text-gold shadow-md">
          <WifiOff className="size-3.5 shrink-0" />
          <span>You Are Offline — Saved Progress Stays Safe</span>
        </div>
      )}

      {updateReady && (
        <div role="status" className="no-print fixed bottom-20 left-4 z-50 flex max-w-xs items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:bottom-5">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-navy">New Version Ready</div>
            <div className="text-[11px] text-muted-foreground">Tap update for latest improvements.</div>
          </div>
          <Button size="sm" onClick={applyUpdate} className="h-8 shrink-0 rounded-lg bg-trust-blue text-xs font-bold text-white">
            <RefreshCw className="size-3" /> Update
          </Button>
        </div>
      )}

      {!dismissed && (deferred || iosTip) && (
        <div className="no-print fixed inset-x-3 bottom-16 z-45 mx-auto max-w-md animate-in fade-in slide-in-from-bottom-3 sm:right-auto sm:bottom-5 sm:left-5">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-[0_18px_44px_rgb(10_25_47/0.22)]">
            <Image src="/icons/icon-192.png" alt="FundenFlo App" width={42} height={42} className="size-10 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-navy sm:text-sm">Install FundenFlo App</div>
              {deferred ? (
                <div className="truncate text-[11px] text-muted-foreground">Fast access from your home screen.</div>
              ) : (
                <div className="text-[11px] leading-snug text-muted-foreground">
                  Tap <Share className="inline size-3 text-trust-blue" /> Share &rarr; <b>Add To Home Screen</b>.
                </div>
              )}
            </div>
            {deferred && (
              <Button size="sm" onClick={install} className="h-8 shrink-0 rounded-xl bg-gold px-3 text-xs font-bold text-navy hover:bg-[#ffc727]">
                <Download className="size-3.5" /> Install
              </Button>
            )}
            <button onClick={dismiss} aria-label="Dismiss install banner" className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-subtle hover:text-navy">
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
