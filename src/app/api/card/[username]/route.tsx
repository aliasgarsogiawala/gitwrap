import { ImageResponse } from "next/og";

import { isCardSurface, SURFACE_COLORS } from "@/lib/design/surfaces";
import { formatHour, formatNumber, formatPercent, plural } from "@/lib/format";
import { normalizeUsername } from "@/lib/github/username";
import { ANTHEMS } from "@/lib/music/anthems";
import { PRESETS } from "@/lib/music/presets";
import { cardFontOptions } from "@/lib/share/fonts";
import { siteUrl } from "@/lib/share/urls";
import { getTwin } from "@/lib/twin/get-twin";
import { getWrapped } from "@/lib/wrapped/get-wrapped";
import { valueOf } from "@/lib/wrapped/metric";
import { MONTH_NAMES } from "@/lib/wrapped/period";

const WIDTH = 1080;
const HEIGHT = 1920;
const PAD = 80;
const MEASURE = WIDTH - PAD * 2;

/** Font size that keeps `text` on one line of `width` px. `emPerChar` is a safe average advance. */
const fitLine = (text: string, width: number, emPerChar: number, max: number) =>
  Math.min(max, Math.floor(width / (text.length * emPerChar)));

/**
 * Portrait story card (1080×1920) for Instagram, WhatsApp status and the
 * "Save image" button. `?surface=gum|cobalt|sun|mint|ink` picks the colour.
 * Satori rules: elements with several children need display flex, and
 * text plus an expression must be one template string.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/card/[username]">) {
  const { username } = await ctx.params;
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) return new Response("Not a GitHub username", { status: 400 });

  const surfaceParam = new URL(request.url).searchParams.get("surface");
  const colors = SURFACE_COLORS[isCardSurface(surfaceParam) ? surfaceParam : "gum"];

  const [result, twin, fonts] = await Promise.all([getWrapped(login), getTwin(login), cardFontOptions()]);
  if (!result.ok) return Response.json({ error: result.error }, { status: 404 });
  const { data } = result;

  const total = valueOf(data.contributions.total) ?? 0;
  const longest = valueOf(data.streaks.longest);
  const language = valueOf(data.languages)?.[0];
  const month = valueOf(data.rhythm.busiestMonth);
  const created = valueOf(data.repositories.createdThisYear)?.length ?? 0;
  const hours = data.rhythm.commitHours;
  const peakHour = hours.status === "sample" ? hours.value.indexOf(Math.max(...hours.value)) : null;
  const preset = PRESETS[data.personality.id];
  const anthem = ANTHEMS[data.personality.id];

  const facts = [
    { value: formatNumber(total), label: plural(total, "contribution") },
    longest && { value: String(longest.days), label: "day streak" },
    language && { value: language.name, label: `${formatPercent(language.share)} of your work (est.)` },
    peakHour !== null && { value: formatHour(peakHour), label: "peak hour (sampled)" },
    month && { value: MONTH_NAMES[month.month], label: "best month" },
    { value: formatNumber(created), label: `new public ${plural(created, "repo")}` },
  ].filter(Boolean) as { value: string; label: string }[];

  const yearStart = new Date(Date.UTC(data.period.year, 0, 1)).getUTCDay();
  const levels = [...Array<number>(yearStart).fill(-1), ...data.contributions.calendar.map((d) => d.level)];
  const weeks = Array.from({ length: 53 }, (_, w) => levels.slice(w * 7, w * 7 + 7));
  const cell = 15;
  const gap = 2.6;

  const twinName = twin?.twin ? `@${twin.twin.login}` : null;
  const shareUrl = `${siteUrl().host}/${data.profile.login.toLowerCase()}`;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: `72px ${PAD}px 0`,
        background: colors.bg,
        color: colors.fg,
        fontFamily: "Anybody",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
        <img src={data.profile.avatarUrl} width={120} height={120} alt="" style={{ objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 48 }}>{`@${data.profile.login}`}</div>
          <div style={{ fontSize: 30 }}>{`GitHub Wrapped ${data.period.year}`}</div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          marginTop: 52,
          fontFamily: "Anybody Condensed",
          fontSize: 172,
          lineHeight: 0.9,
          textTransform: "uppercase",
          // The black condensed cut is spaced for text sizes. Any tighter and capitals fuse.
          letterSpacing: 5,
        }}
      >
        {data.personality.title}
      </div>
      <div style={{ display: "flex", marginTop: 24, fontSize: 40, lineHeight: 1.2 }}>
        {data.personality.tagline}
      </div>

      <div style={{ display: "flex", gap, marginTop: 48 }}>
        {weeks.map((week, w) => (
          <div key={w} style={{ display: "flex", flexDirection: "column", gap }}>
            {Array.from({ length: 7 }, (_, d) => {
              const level = week[d];
              return (
                <div
                  key={d}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: 2,
                    background: level === undefined || level < 0 ? "transparent" : colors.cells[level],
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: 18, fontSize: 28 }}>
        {`Played as music, this graph is ${preset.genre} at ${preset.bpm} bpm`}
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          marginTop: 40,
          paddingTop: 36,
          borderTop: `6px solid ${colors.fg}`,
          rowGap: 32,
        }}
      >
        {facts.map((fact) => (
          <div key={fact.label} style={{ display: "flex", flexDirection: "column", width: "50%" }}>
            <div style={{ fontFamily: "Anybody Condensed", fontSize: 104, lineHeight: 0.9, letterSpacing: 2 }}>
              {fact.value}
            </div>
            <div style={{ fontSize: 28, marginTop: 8 }}>{fact.label}</div>
          </div>
        ))}
      </div>

      {/* Inverted, full-bleed footer: who you matched, what you sound like, where to watch. */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          margin: `auto -${PAD}px 0`,
          padding: `52px ${PAD}px 60px`,
          background: colors.fg,
          color: colors.bg,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          {twin?.twin && twinName && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 22, width: "50%" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
              <img src={twin.twin.avatarUrl} width={120} height={120} alt="" style={{ objectFit: "cover" }} />
              <FooterFact
                value={twinName}
                label={`Git twin, ${twin.similarity}% match`}
                size={fitLine(twinName, 270, 0.42, 84)}
              />
            </div>
          )}
          <FooterFact
            value={anthem.title}
            label={`Anthem by ${anthem.artist}`}
            size={fitLine(anthem.title, MEASURE / 2, 0.38, 84)}
          />
        </div>
        <div style={{ display: "flex", marginTop: 40, fontSize: fitLine(shareUrl, MEASURE, 0.66, 36) }}>
          {shareUrl}
        </div>
      </div>
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      fonts,
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    },
  );
}

function FooterFact({ value, label, size }: { value: string; label: string; size: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: "Anybody Condensed", fontSize: size, lineHeight: 1, letterSpacing: 2 }}>
        {value}
      </div>
      <div style={{ fontSize: 26, marginTop: 8 }}>{label}</div>
    </div>
  );
}
