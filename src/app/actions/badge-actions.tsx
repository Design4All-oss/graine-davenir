"use server";

import { createAdminClient } from "@/utils/supabase/admin";
import satori from "satori";
import sharp from "sharp";
import { readFile } from "fs/promises";
import path from "path";
import React from 'react';

/**
 * Generate a high-quality PNG badge for a member
 */
export async function generateMemberBadge(memberId: string): Promise<Buffer> {
    const adminSupabase = await createAdminClient();

    // Fetch member data
    const { data: member, error } = await adminSupabase
        .from("members")
        .select("id, first_name, last_name, membership_type, professional_photo_url")
        .eq("id", memberId)
        .single();

    if (error || !member) {
        throw new Error("Member not found");
    }

    // Get signed URL for photo if available
    let photoDataUrl: string | undefined;
    if (member.professional_photo_url && !member.professional_photo_url.startsWith('http')) {
        const { data: signedUrl } = await adminSupabase.storage
            .from("members_documents")
            .createSignedUrl(member.professional_photo_url, 3600);

        if (signedUrl?.signedUrl) {
            try {
                const response = await fetch(signedUrl.signedUrl);
                const buffer = await response.arrayBuffer();
                const base64 = Buffer.from(buffer).toString('base64');
                photoDataUrl = `data:image/jpeg;base64,${base64}`;
            } catch (err) {
                console.error("Failed to fetch member photo:", err);
            }
        }
    }

    // Load font - Use the one found in node_modules as fallback
    const fontPath = path.join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf");
    let fontData: ArrayBuffer;
    try {
        fontData = await readFile(fontPath);
    } catch (err) {
        console.error("Critical: Font file not found at", fontPath);
        throw new Error("Font file not found");
    }

    // Generate SVG using satori
    const svg = await satori(
        <div
            style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ffffff',
                padding: '60px',
                position: 'relative',
            }}
        >
            {/* Background Decor */}
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '30%', backgroundColor: '#020659', opacity: 0.05 }} />

            {/* Header */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: '#020659', marginBottom: 10 }}>
                    GRAINE D'AVENIR
                </div>
                <div style={{ fontSize: 20, color: '#666', letterSpacing: 4 }}>
                    CARTE DE MEMBRE OFFICIELLE
                </div>
            </div>

            {/* Photo Container */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 300,
                    height: 300,
                    borderRadius: 30,
                    overflow: 'hidden',
                    backgroundColor: '#f8f9fa',
                    border: '4px solid #020659',
                    marginTop: 40,
                    marginBottom: 40,
                }}
            >
                {photoDataUrl ? (
                    <img src={photoDataUrl} width="300" height="300" style={{ objectFit: 'cover' }} />
                ) : (
                    <div style={{ fontSize: 100, color: '#020659', fontWeight: 'bold' }}>
                        {member.first_name.charAt(0)}{member.last_name.charAt(0)}
                    </div>
                )}
            </div>

            {/* Member Info */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: 20 }}>
                <div style={{ fontSize: 42, fontWeight: 'bold', color: '#020659', textAlign: 'center' }}>
                    {member.first_name.toUpperCase()} {member.last_name.toUpperCase()}
                </div>

                <div
                    style={{
                        fontSize: 24,
                        color: '#fff',
                        backgroundColor: '#020659',
                        padding: '12px 40px',
                        borderRadius: 12,
                        textTransform: 'uppercase',
                        letterSpacing: 2,
                    }}
                >
                    {member.membership_type || 'MEMBRE'}
                </div>

                <div style={{ display: 'flex', marginTop: 20, flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: 18, color: '#999' }}>IDENTIFIANT UNIQUE</div>
                    <div style={{ fontSize: 22, fontWeight: 'bold', color: '#333', marginTop: 5 }}>
                        {member.id.split('-')[0].toUpperCase()}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', borderTop: '2px solid #eee', paddingTop: 40 }}>
                <div style={{ fontSize: 16, color: '#666' }}>
                    Association Graine d'Avenir - www.graineavenir.org
                </div>
            </div>
        </div>,
        {
            width: 800,
            height: 1200,
            fonts: [
                {
                    name: "Inter",
                    data: fontData,
                    weight: 700,
                    style: "normal",
                },
            ],
        }
    );

    // Convert SVG to PNG using sharp
    const pngBuffer = await sharp(Buffer.from(svg))
        .png({ quality: 100 })
        .toBuffer();

    return pngBuffer;
}

/**
 * Send badge email via Brevo
 */
export async function sendBadgeEmail(memberId: string, badgeBuffer: Buffer) {
    const adminSupabase = await createAdminClient();

    // Fetch member data
    const { data: member } = await adminSupabase
        .from("members")
        .select("email, first_name, last_name")
        .eq("id", memberId)
        .single();

    if (!member) {
        throw new Error("Member not found");
    }

    const brevoApiKey = process.env.BREVO_API_KEY;
    if (!brevoApiKey) {
        console.error("BREVO_API_KEY not configured");
        return { error: "Email service not configured" };
    }

    const base64Badge = badgeBuffer.toString("base64");

    try {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": brevoApiKey,
                "content-type": "application/json",
            },
            body: JSON.stringify({
                sender: {
                    name: process.env.BREVO_SENDER_NAME || "Graine d'Avenir",
                    email: process.env.BREVO_SENDER_EMAIL || "noreply@graineavenir.org",
                },
                to: [
                    {
                        email: member.email,
                        name: `${member.first_name} ${member.last_name}`,
                    },
                ],
                subject: "Bienvenue à Graine d'Avenir - Votre badge de membre",
                htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #020659;">Bienvenue à Graine d'Avenir !</h2>
            <p>Bonjour ${member.first_name},</p>
            <p>Félicitations ! Votre adhésion à l'association <strong>Graine d'Avenir</strong> a été officiellement approuvée.</p>
            <p>Vous faites maintenant partie de notre communauté. Vous trouverez en pièce jointe votre <strong>badge de membre officiel</strong>.</p>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #666;">Ce badge peut être :</p>
              <ul style="font-size: 14px; color: #666;">
                <li>Imprimé pour vos événements</li>
                <li>Conservé sur votre téléphone</li>
                <li>Utilisé comme preuve d'adhésion</li>
              </ul>
            </div>
            <p>Nous sommes ravis de vous compter parmi nous !</p>
            <p>Cordialement,<br/><strong>L'équipe Graine d'Avenir</strong></p>
          </div>
        `,
                attachment: [
                    {
                        content: base64Badge,
                        name: `badge-${member.last_name.toLowerCase()}.png`,
                    },
                ],
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("Brevo API error:", errorData);
            return { error: "Failed to send email" };
        }

        return { success: true };
    } catch (error) {
        console.error("Email sending error:", error);
        return { error: "Failed to send email" };
    }
}
