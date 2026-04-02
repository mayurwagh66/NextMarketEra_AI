import jsPDF from 'jspdf';

// ─── Strip emoji & unsupported Unicode for jsPDF (Helvetica) ────
// jsPDF's built-in fonts only support basic Latin/Western characters.
// Emoji and extended Unicode will render as garbled mojibake text.
function sanitizeForPDF(text: string): string {
  return text
    // Remove emoji & pictographs (all major ranges)
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '')  // Emoticons
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')  // Misc Symbols & Pictographs
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')  // Transport & Map
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '')  // Flags
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')  // Supplemental Symbols
    .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '')  // Chess Symbols
    .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '')  // Symbols Extended-A
    .replace(/[\u{2600}-\u{26FF}]/gu, '')    // Misc Symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')    // Dingbats
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')    // Variation Selectors
    .replace(/[\u{200D}]/gu, '')             // Zero Width Joiner
    .replace(/[\u{20E3}]/gu, '')             // Combining Enclosing Keycap
    .replace(/[\u{E0020}-\u{E007F}]/gu, '')  // Tags
    .replace(/[\u{2300}-\u{23FF}]/gu, '')    // Misc Technical
    .replace(/[\u{2B50}-\u{2B55}]/gu, '')    // Stars
    .replace(/[\u{203C}\u{2049}]/gu, '')     // Exclamation marks
    .replace(/[\u{00A9}\u{00AE}]/gu, '')     // Copyright, Registered
    .replace(/[\u{2122}]/gu, '')             // Trademark
    .replace(/[\u{2934}-\u{2935}]/gu, '')    // Arrows
    .replace(/[\u{25AA}-\u{25FE}]/gu, '')    // Geometric shapes
    .replace(/[\u{2194}-\u{21AA}]/gu, '')    // Arrows
    .replace(/[\u{231A}-\u{231B}]/gu, '')    // Watch, Hourglass
    .replace(/[\u{23E9}-\u{23F3}]/gu, '')    // Media controls
    .replace(/[\u{23F8}-\u{23FA}]/gu, '')    // Media controls
    .replace(/[\u{25FB}-\u{25FE}]/gu, '')    // Squares
    .replace(/[\u{2614}-\u{2615}]/gu, '')    // Umbrella, Hot Beverage
    .replace(/[\u{2648}-\u{2653}]/gu, '')    // Zodiac
    .replace(/[\u{267F}]/gu, '')             // Wheelchair
    .replace(/[\u{2693}]/gu, '')             // Anchor
    .replace(/[\u{26A1}]/gu, '')             // High Voltage
    .replace(/[\u{26AA}-\u{26AB}]/gu, '')    // Circles
    .replace(/[\u{26BD}-\u{26BE}]/gu, '')    // Soccer, Baseball
    .replace(/[\u{26C4}-\u{26C5}]/gu, '')    // Snowman, Sun
    .replace(/[\u{26D4}]/gu, '')             // No Entry
    .replace(/[\u{26EA}]/gu, '')             // Church
    .replace(/[\u{26F2}-\u{26F3}]/gu, '')    // Fountain, Golf
    .replace(/[\u{26F5}]/gu, '')             // Sailboat
    .replace(/[\u{26FA}]/gu, '')             // Tent
    .replace(/[\u{26FD}]/gu, '')             // Fuel Pump
    .replace(/[\u{2702}]/gu, '')             // Scissors
    .replace(/[\u{2705}]/gu, '')             // Check Mark
    .replace(/[\u{2708}-\u{270D}]/gu, '')    // Airplane to Writing Hand
    .replace(/[\u{270F}]/gu, '')             // Pencil
    .replace(/[\u{2712}]/gu, '')             // Black Nib
    .replace(/[\u{2714}]/gu, '')             // Check Mark
    .replace(/[\u{2716}]/gu, '')             // Cross Mark
    .replace(/[\u{271D}]/gu, '')             // Latin Cross
    .replace(/[\u{2721}]/gu, '')             // Star of David
    .replace(/[\u{2728}]/gu, '')             // Sparkles
    .replace(/[\u{2733}-\u{2734}]/gu, '')    // Eight Spoked Asterisk
    .replace(/[\u{2744}]/gu, '')             // Snowflake
    .replace(/[\u{2747}]/gu, '')             // Sparkle
    .replace(/[\u{274C}]/gu, '')             // Cross Mark
    .replace(/[\u{274E}]/gu, '')             // Cross Mark
    .replace(/[\u{2753}-\u{2755}]/gu, '')    // Question Marks
    .replace(/[\u{2757}]/gu, '')             // Exclamation Mark
    .replace(/[\u{2763}-\u{2764}]/gu, '')    // Heart Exclamation, Heart
    .replace(/[\u{2795}-\u{2797}]/gu, '')    // Plus, Minus, Division
    .replace(/[\u{27A1}]/gu, '')             // Right Arrow
    .replace(/[\u{27B0}]/gu, '')             // Curly Loop
    .replace(/  +/g, ' ')                    // Collapse multiple spaces
    .trim();
}

// ─── Color palette ───────────────────────────────────────────────
const COLORS = {
  primary: [59, 130, 246] as [number, number, number],    // blue-500
  secondary: [139, 92, 246] as [number, number, number],  // purple-500
  accent: [236, 72, 153] as [number, number, number],     // pink-500
  dark: [17, 24, 39] as [number, number, number],         // gray-900
  text: [31, 41, 55] as [number, number, number],         // gray-800
  lightText: [107, 114, 128] as [number, number, number], // gray-500
  border: [229, 231, 235] as [number, number, number],    // gray-200
  bg: [249, 250, 251] as [number, number, number],        // gray-50
  white: [255, 255, 255] as [number, number, number],
};

// ─── PDF Helper class ────────────────────────────────────────────
class PDFBuilder {
  pdf: jsPDF;
  y: number;
  pageWidth: number;
  pageHeight: number;
  margin: number;
  contentWidth: number;

  constructor() {
    this.pdf = new jsPDF('p', 'mm', 'a4');
    this.pageWidth = 210;
    this.pageHeight = 297;
    this.margin = 15;
    this.contentWidth = this.pageWidth - this.margin * 2;
    this.y = this.margin;
  }

  checkPageBreak(needed: number) {
    if (this.y + needed > this.pageHeight - this.margin) {
      this.pdf.addPage();
      this.y = this.margin;
      return true;
    }
    return false;
  }

  addHeader(title: string, businessName: string) {
    // Header bar
    this.pdf.setFillColor(...COLORS.dark);
    this.pdf.rect(0, 0, this.pageWidth, 35, 'F');

    // Gradient accent line
    this.pdf.setFillColor(...COLORS.primary);
    this.pdf.rect(0, 35, this.pageWidth / 3, 1.5, 'F');
    this.pdf.setFillColor(...COLORS.secondary);
    this.pdf.rect(this.pageWidth / 3, 35, this.pageWidth / 3, 1.5, 'F');
    this.pdf.setFillColor(...COLORS.accent);
    this.pdf.rect((this.pageWidth / 3) * 2, 35, this.pageWidth / 3, 1.5, 'F');

    // Title
    this.pdf.setTextColor(...COLORS.white);
    this.pdf.setFontSize(18);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(title, this.margin, 16);

    // Business name
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(180, 190, 210);
    this.pdf.text(businessName, this.margin, 24);

    // Date
    this.pdf.text(
      `Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`,
      this.margin, 30
    );

    // Brand watermark
    this.pdf.setTextColor(100, 110, 130);
    this.pdf.setFontSize(8);
    this.pdf.text('NextMarketEra AI', this.pageWidth - this.margin, 30, { align: 'right' });

    this.y = 42;
  }

  addSectionTitle(text: string, color: [number, number, number] = COLORS.primary) {
    const clean = sanitizeForPDF(text);
    this.checkPageBreak(14);
    // Section accent bar
    this.pdf.setFillColor(...color);
    this.pdf.roundedRect(this.margin, this.y, 3, 8, 1.5, 1.5, 'F');

    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(14);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(clean, this.margin + 7, this.y + 6);
    this.y += 14;
  }

  addSubTitle(text: string) {
    const clean = sanitizeForPDF(text);
    this.checkPageBreak(10);
    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(clean, this.margin + 4, this.y + 4);
    this.y += 9;
  }

  addText(text: string, indent: number = 0) {
    const clean = sanitizeForPDF(text);
    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');

    const lines = this.pdf.splitTextToSize(clean, this.contentWidth - indent);
    for (const line of lines) {
      this.checkPageBreak(6);
      this.pdf.text(line, this.margin + indent, this.y + 4);
      this.y += 5.5;
    }
    this.y += 2;
  }

  addLightText(text: string, indent: number = 0) {
    const clean = sanitizeForPDF(text);
    this.pdf.setTextColor(...COLORS.lightText);
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'normal');

    const lines = this.pdf.splitTextToSize(clean, this.contentWidth - indent);
    for (const line of lines) {
      this.checkPageBreak(5);
      this.pdf.text(line, this.margin + indent, this.y + 3);
      this.y += 5;
    }
    this.y += 1;
  }

  addBulletPoint(text: string, bulletColor: [number, number, number] = COLORS.primary) {
    const clean = sanitizeForPDF(text);
    this.checkPageBreak(7);
    this.pdf.setFillColor(...bulletColor);
    this.pdf.circle(this.margin + 6, this.y + 2.5, 1.2, 'F');

    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');

    const lines = this.pdf.splitTextToSize(clean, this.contentWidth - 14);
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) this.checkPageBreak(5.5);
      this.pdf.text(lines[i], this.margin + 11, this.y + 4);
      this.y += 5.5;
    }
    this.y += 1;
  }

  addNumberedItem(num: number, text: string, color: [number, number, number] = COLORS.primary) {
    const clean = sanitizeForPDF(text);
    this.checkPageBreak(7);
    // Number circle
    this.pdf.setFillColor(...color);
    this.pdf.circle(this.margin + 6, this.y + 3, 3, 'F');
    this.pdf.setTextColor(...COLORS.white);
    this.pdf.setFontSize(8);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(String(num), this.margin + 6, this.y + 4.2, { align: 'center' });

    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');

    const lines = this.pdf.splitTextToSize(clean, this.contentWidth - 16);
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) this.checkPageBreak(5.5);
      this.pdf.text(lines[i], this.margin + 13, this.y + 4);
      this.y += 5.5;
    }
    this.y += 1.5;
  }

  addKeyValue(key: string, value: string) {
    const cleanKey = sanitizeForPDF(key);
    const cleanValue = sanitizeForPDF(value);
    this.checkPageBreak(7);
    this.pdf.setTextColor(...COLORS.lightText);
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(cleanKey + ':', this.margin + 4, this.y + 4);

    this.pdf.setTextColor(...COLORS.text);
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');

    const keyWidth = this.pdf.getTextWidth(cleanKey + ':  ');
    const valueLines = this.pdf.splitTextToSize(cleanValue, this.contentWidth - keyWidth - 8);
    for (let i = 0; i < valueLines.length; i++) {
      if (i > 0) {
        this.checkPageBreak(5.5);
        this.pdf.text(valueLines[i], this.margin + 4 + keyWidth, this.y + 4);
        this.y += 5.5;
      } else {
        this.pdf.text(valueLines[i], this.margin + 4 + keyWidth, this.y + 4);
      }
    }
    this.y += 7;
  }

  addCard(title: string, content: () => void, color: [number, number, number] = COLORS.primary) {
    this.checkPageBreak(20);
    const startY = this.y;

    // We'll draw the card background after knowing the height
    const tempY = this.y;
    this.y += 4;

    // Card title
    this.pdf.setTextColor(...color);
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(sanitizeForPDF(title), this.margin + 8, this.y + 4);
    this.y += 10;

    // Card content
    content();

    this.y += 2;
    const cardHeight = this.y - tempY;

    // Draw card background behind content
    this.pdf.setFillColor(...COLORS.bg);
    this.pdf.setDrawColor(...COLORS.border);
    this.pdf.roundedRect(this.margin + 2, startY, this.contentWidth - 4, cardHeight, 2, 2, 'FD');

    // Left accent bar
    this.pdf.setFillColor(...color);
    this.pdf.roundedRect(this.margin + 2, startY, 2, cardHeight, 1, 1, 'F');

    this.y += 4;
  }

  addDivider() {
    this.checkPageBreak(6);
    this.pdf.setDrawColor(...COLORS.border);
    this.pdf.setLineWidth(0.3);
    this.pdf.line(this.margin, this.y, this.pageWidth - this.margin, this.y);
    this.y += 6;
  }

  addSpacer(height: number = 6) {
    this.y += height;
  }

  addTags(tags: string[], color: [number, number, number] = COLORS.secondary) {
    this.checkPageBreak(10);
    let x = this.margin + 4;
    const maxX = this.pageWidth - this.margin;

    this.pdf.setFontSize(8);
    this.pdf.setFont('helvetica', 'normal');

    for (const tag of tags) {
      const cleanTag = sanitizeForPDF(tag);
      const tagText = cleanTag.startsWith('#') ? cleanTag : `#${cleanTag}`;
      const tagWidth = this.pdf.getTextWidth(tagText) + 6;

      if (x + tagWidth > maxX) {
        x = this.margin + 4;
        this.y += 7;
        this.checkPageBreak(8);
      }

      // Draw tag background
      this.pdf.setFillColor(color[0] + 60 > 255 ? 255 : color[0] + 60, color[1] + 60 > 255 ? 255 : color[1] + 60, color[2] + 60 > 255 ? 255 : color[2] + 60);
      this.pdf.roundedRect(x, this.y, tagWidth, 6, 1.5, 1.5, 'F');
      this.pdf.setTextColor(...color);
      this.pdf.text(tagText, x + 3, this.y + 4.2);
      x += tagWidth + 3;
    }
    this.y += 10;
  }

  addFooter() {
    const pageCount = this.pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      this.pdf.setPage(i);
      this.pdf.setFillColor(...COLORS.bg);
      this.pdf.rect(0, this.pageHeight - 12, this.pageWidth, 12, 'F');
      this.pdf.setDrawColor(...COLORS.border);
      this.pdf.line(this.margin, this.pageHeight - 12, this.pageWidth - this.margin, this.pageHeight - 12);

      this.pdf.setTextColor(...COLORS.lightText);
      this.pdf.setFontSize(7);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.text('Powered by NextMarketEra AI • AI-Driven Marketing Platform', this.margin, this.pageHeight - 5);
      this.pdf.text(`Page ${i} of ${pageCount}`, this.pageWidth - this.margin, this.pageHeight - 5, { align: 'right' });
    }
  }

  save(filename: string) {
    this.addFooter();
    this.pdf.save(filename);
  }
}

// ═══════════════════════════════════════════════════════════════════
// EXPORT FUNCTIONS — each reads actual data from the DOM elements
// ═══════════════════════════════════════════════════════════════════

function extractTextFromElement(elementId: string): { texts: string[]; html: string } {
  const el = document.getElementById(elementId);
  if (!el) return { texts: [], html: '' };
  const texts = el.innerText.split('\n').filter(line => line.trim().length > 0);
  return { texts, html: el.innerHTML };
}

// ─── Business Profile PDF ────────────────────────────────────────
export async function exportBusinessProfileToPDF(businessName: string, profile: any): Promise<boolean> {
  try {
    const builder = new PDFBuilder();
    builder.addHeader('AI Business Profile', businessName);

    const sections = [
      { key: 'summary', title: 'Business Summary', color: COLORS.primary },
      { key: 'audiencePersona', title: 'Target Audience', color: COLORS.secondary },
      { key: 'uniqueSellingPoints', title: 'Unique Selling Points', color: COLORS.accent },
      { key: 'brandTone', title: 'Brand Voice & Tone', color: COLORS.primary },
      { key: 'contentPillars', title: 'Content Pillars', color: COLORS.secondary },
      { key: 'campaignStrategy', title: 'Campaign Strategy', color: COLORS.accent },
    ];

    for (const section of sections) {
      const content = profile?.[section.key];
      if (!content) continue;

      builder.addSectionTitle(section.title, section.color as [number, number, number]);

      if (Array.isArray(content)) {
        content.forEach((item: string, idx: number) => {
          builder.addNumberedItem(idx + 1, item, section.color as [number, number, number]);
        });
      } else {
        builder.addText(String(content), 4);
      }
      builder.addSpacer(4);
    }

    builder.save(`${businessName.replace(/\s+/g, '_')}_Business_Profile.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Content Calendar PDF ────────────────────────────────────────
export async function exportContentCalendarToPDF(businessName: string): Promise<boolean> {
  try {
    const { texts } = extractTextFromElement('content-calendar-content');
    if (texts.length === 0) return false;

    const builder = new PDFBuilder();
    builder.addHeader('Weekly Content Calendar', businessName);

    // Parse the calendar cards from DOM text
    const el = document.getElementById('content-calendar-content');
    if (!el) return false;

    const cards = el.querySelectorAll('[class*="premium-card"], [class*="cursor-pointer"]');
    const dayColors: [number, number, number][] = [COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.primary];

    if (cards.length > 0) {
      cards.forEach((card, idx) => {
        const cardText = (card as HTMLElement).innerText.split('\n').filter((l: string) => l.trim());
        if (cardText.length === 0) return;

        const color = dayColors[idx % dayColors.length];
        builder.addSectionTitle(`${cardText[0] || `Day ${idx + 1}`}`, color);

        cardText.slice(1).forEach((line: string) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('#')) {
            // Skip hashtags for now, collect them
          } else if (trimmed.length > 0) {
            builder.addText(trimmed, 4);
          }
        });

        // Extract hashtags
        const hashtags = cardText.filter((l: string) => l.trim().startsWith('#'));
        if (hashtags.length > 0) {
          builder.addTags(hashtags.map((h: string) => h.trim()));
        }

        builder.addSpacer(3);
        builder.addDivider();
      });
    } else {
      // Fallback: just dump the text
      texts.forEach(line => builder.addText(line, 4));
    }

    builder.save(`${businessName.replace(/\s+/g, '_')}_Content_Calendar.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Captions PDF ────────────────────────────────────────────────
export async function exportCaptionsToPDF(businessName: string): Promise<boolean> {
  try {
    const el = document.getElementById('captions-content');
    if (!el) return false;

    const builder = new PDFBuilder();
    builder.addHeader('AI Generated Captions', businessName);

    const cards = el.querySelectorAll('[class*="premium-card"]');

    if (cards.length > 0) {
      cards.forEach((card, idx) => {
        const lines = (card as HTMLElement).innerText.split('\n').filter((l: string) => l.trim());
        if (lines.length === 0) return;

        const color: [number, number, number] = idx % 3 === 0 ? COLORS.primary : idx % 3 === 1 ? COLORS.secondary : COLORS.accent;
        builder.addSectionTitle(`Caption ${idx + 1}`, color);

        // Parse caption parts
        let captionText = '';
        let cta = '';
        const hashtags: string[] = [];
        let section = 'caption';

        lines.forEach((line: string) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('Option') || trimmed === 'Copy Caption' || trimmed === 'Copied!') return;
          if (trimmed === 'Hashtags') { section = 'hashtags'; return; }
          if (trimmed.startsWith('#')) { hashtags.push(trimmed); return; }

          if (section === 'caption') {
            if (!captionText) captionText = trimmed;
            else if (!cta) cta = trimmed;
          }
        });

        if (captionText) {
          builder.addSubTitle('Caption');
          builder.addText(captionText, 4);
        }
        if (cta) {
          builder.addSubTitle('Call to Action');
          builder.addText(cta, 4);
        }
        if (hashtags.length > 0) {
          builder.addSubTitle('Hashtags');
          builder.addTags(hashtags);
        }

        builder.addDivider();
      });
    } else {
      const { texts } = extractTextFromElement('captions-content');
      texts.forEach(line => builder.addText(line, 4));
    }

    builder.save(`${businessName.replace(/\s+/g, '_')}_Captions.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Festival Campaigns PDF ──────────────────────────────────────
export async function exportFestivalCampaignsToPDF(businessName: string): Promise<boolean> {
  try {
    const el = document.getElementById('festival-campaigns-content');
    if (!el) return false;

    const builder = new PDFBuilder();
    builder.addHeader('Festival Marketing Campaigns', businessName);

    const cards = el.querySelectorAll('[class*="premium-card"]');

    if (cards.length > 0) {
      cards.forEach((card, idx) => {
        const lines = (card as HTMLElement).innerText.split('\n').filter((l: string) => l.trim());
        if (lines.length === 0) return;

        const color: [number, number, number] = idx % 3 === 0 ? COLORS.accent : idx % 3 === 1 ? COLORS.primary : COLORS.secondary;
        builder.addSectionTitle(`Campaign ${idx + 1}: ${lines[0] || ''}`, color);

        lines.slice(1).forEach((line: string) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('#')) {
            builder.addTags([trimmed]);
          } else if (trimmed.length > 0) {
            builder.addBulletPoint(trimmed, color);
          }
        });

        builder.addSpacer(3);
        builder.addDivider();
      });
    } else {
      const { texts } = extractTextFromElement('festival-campaigns-content');
      texts.forEach(line => builder.addText(line, 4));
    }

    builder.save(`${businessName.replace(/\s+/g, '_')}_Festival_Campaigns.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Ad Recommendations PDF ─────────────────────────────────────
export async function exportAdRecommendationsToPDF(businessName: string): Promise<boolean> {
  try {
    const el = document.getElementById('ad-recommendations-content');
    if (!el) return false;

    const builder = new PDFBuilder();
    builder.addHeader('AI Ad Recommendations', businessName);

    // Extract text content directly
    const allText = el.innerText;
    const sections = allText.split('\n').filter((l: string) => l.trim());

    let currentSection = '';
    sections.forEach((line: string) => {
      const trimmed = line.trim();

      // Detect section headers
      if (['Campaign Objective', 'Target Audience', 'Estimated ROI', 'Budget Allocation',
           'Recommended Ad Formats', 'Performance Projections', 'Strategic Advice',
           'Optimization Tips', 'AI Insights & Recommendations'].includes(trimmed)) {
        currentSection = trimmed;
        builder.addSectionTitle(trimmed, COLORS.primary);
        return;
      }

      if (trimmed.length === 0) return;

      // Format values
      if (trimmed.includes('%') && (trimmed.includes('Awareness') || trimmed.includes('Consideration') || trimmed.includes('Conversion'))) {
        builder.addKeyValue(trimmed.split(':')[0] || trimmed, trimmed.split(':')[1]?.trim() || trimmed);
      } else if (trimmed.match(/^\d+\./) || trimmed.startsWith('•') || trimmed.startsWith('-')) {
        builder.addBulletPoint(trimmed.replace(/^[\d.•\-]\s*/, ''), COLORS.secondary);
      } else {
        builder.addText(trimmed, 4);
      }
    });

    builder.save(`${businessName.replace(/\s+/g, '_')}_Ad_Recommendations.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Analytics PDF ───────────────────────────────────────────────
export async function exportAnalyticsToPDF(businessName: string): Promise<boolean> {
  try {
    const el = document.getElementById('analytics-content');
    if (!el) return false;

    const builder = new PDFBuilder();
    builder.addHeader('Performance Analytics Report', businessName);

    const allText = el.innerText;
    const lines = allText.split('\n').filter((l: string) => l.trim());

    let currentSection = '';
    lines.forEach((line: string) => {
      const trimmed = line.trim();

      // Detect metric headers or section titles
      const metricHeaders = ['Followers', 'Engagement Rate', 'Reach', 'Impressions', 'Click Rate', 'Conversion Rate',
                             'Platform Performance', 'Content Performance', 'AI Insights', 'Recommendations',
                             'Growth Metrics', 'Audience Insights'];
      
      if (metricHeaders.some(h => trimmed.includes(h)) && trimmed.length < 50) {
        currentSection = trimmed;
        builder.addSectionTitle(trimmed, COLORS.primary);
        return;
      }

      if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
        builder.addBulletPoint(trimmed.replace(/^[•\-]\s*/, ''), COLORS.secondary);
      } else if (trimmed.match(/^\d/) && trimmed.includes('%')) {
        builder.addKeyValue('Metric', trimmed);
      } else if (trimmed.length > 0) {
        builder.addText(trimmed, 4);
      }
    });

    builder.save(`${businessName.replace(/\s+/g, '_')}_Analytics_Report.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}

// ─── Daily Actions PDF ───────────────────────────────────────────
export async function exportDailyActionsToPDF(businessName: string): Promise<boolean> {
  try {
    const el = document.getElementById('daily-actions-content');
    if (!el) return false;

    const builder = new PDFBuilder();
    builder.addHeader('Daily Action Plan', businessName);

    const cards = el.querySelectorAll('[class*="premium-card"]');

    if (cards.length > 0) {
      cards.forEach((card, idx) => {
        const lines = (card as HTMLElement).innerText.split('\n').filter((l: string) => l.trim());
        if (lines.length === 0) return;

        const color: [number, number, number] = idx % 3 === 0 ? COLORS.primary : idx % 3 === 1 ? COLORS.secondary : COLORS.accent;
        builder.addSectionTitle(`${lines[0] || `Action ${idx + 1}`}`, color);

        lines.slice(1).forEach((line: string) => {
          const trimmed = line.trim();
          if (trimmed === 'Done' || trimmed === 'Mark as Done' || trimmed === 'Completed') return;
          if (trimmed.length > 0) {
            builder.addBulletPoint(trimmed, color);
          }
        });

        builder.addSpacer(2);
        builder.addDivider();
      });
    } else {
      const { texts } = extractTextFromElement('daily-actions-content');
      texts.forEach(line => builder.addText(line, 4));
    }

    builder.save(`${businessName.replace(/\s+/g, '_')}_Daily_Actions.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export error:', error);
    return false;
  }
}
