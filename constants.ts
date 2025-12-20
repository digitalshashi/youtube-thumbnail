
import { StylePreset } from './types';

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'hype_mrbeast',
    label: 'MrBeast / Viral Hype',
    prompt_modifier: 'Extremely high saturation, wide angle lens, exaggerated facial expressions, open mouth shock, bright studio lighting, bold outlines, vibrant background, explosive energy, high contrast, youtube clickbait style.',
    description: 'Hyper-vibrant, high contrast, viral aesthetic.'
  },
  {
    id: 'sports_action',
    label: 'Sports / High Action',
    prompt_modifier: 'Frozen in time action shot, high shutter speed, sweat droplets, stadium floodlights, dynamic motion blur background, intense determination, athletic physique, hdr sports photography, ESPN magazine style.',
    description: 'Dynamic, high-energy sports photography.'
  },
  {
    id: 'lifestyle_vlog',
    label: 'Lifestyle / Vlog',
    prompt_modifier: 'Bright natural lighting, airy aesthetic, golden hour sun, GoPro hero wide angle, candid moment, authentic smile, travel background, instagram influencer style, soft colors, casey neistat style.',
    description: 'Bright, authentic, travel and daily life vibes.'
  },
  {
    id: 'tech_review',
    label: 'Tech / Product Review',
    prompt_modifier: 'MKBHD style, crisp studio lighting, clean solid background with soft gradient, sharp product focus, shallow depth of field, futuristic neon rim light, 8k tech photography, modern minimal.',
    description: 'Clean, sharp, modern tech aesthetic.'
  },
  {
    id: 'gaming_neon',
    label: 'Gaming / Streamer',
    prompt_modifier: 'RGB led room lighting, purple and blue neon atmosphere, gaming headset, excited gamer expression, cyber aesthetic, digital overlays, saturated colors, twitch streamer vibe.',
    description: 'Neon-soaked, high-energy gaming vibe.'
  },
  {
    id: 'educational_minimal',
    label: 'Educational / Minimal',
    prompt_modifier: 'Solid color background, high contrast subject, clean composition, space for text, professional studio lighting, serious but approachable, masterclass aesthetic.',
    description: 'Clean, professional, focus on subject.'
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    prompt_modifier: 'Movie scene aesthetic, anamorphic lens flare, teal and orange color grading, dramatic shadows, volumetric lighting, film grain, wide aspect ratio feel.',
    description: 'Looks like a high-budget movie still.'
  },
  {
    id: 'cinematic_4k_portrait',
    label: 'Cinematic 4K Portrait',
    prompt_modifier: '85mm portrait lens, f/1.8 aperture, creamy bokeh background, sharp focus on eyes, studio rim lighting, golden hour glow, high dynamic range, hyper-detailed facial features.',
    description: 'Close-up, high-quality portraiture with depth.'
  },
  {
    id: '3d_semi_realistic',
    label: '3D Semi-Realistic',
    prompt_modifier: 'High-fidelity 3D render, semi-realistic texture, Pixar-esque but mature, subsurface scattering, soft rim lighting, smooth skin texture, expressive eyes, 8k render, octane render style.',
    description: 'Stylized 3D character look, great for storytelling.'
  },
  {
    id: 'realistic',
    label: 'Realistic / Documentary',
    prompt_modifier: 'Photorealistic, raw photography, 8k resolution, natural skin texture, imperfections visible, shot on Sony A7R IV, incredibly detailed, lifelike, national geographic style.',
    description: 'True-to-life photography style.'
  },
  {
    id: 'horror_mystery',
    label: 'Dark / Mystery',
    prompt_modifier: 'Dark vignette, grainy film texture, desaturated colors with red accents, mysterious fog, psychological thriller vibe, scary atmosphere, rembrandt lighting.',
    description: 'Best for horror, crime, and serious topics.'
  },
  {
    id: 'custom',
    label: 'Custom / Manual',
    prompt_modifier: '', // Handled dynamically
    description: 'Write your own specific visual style prompt.'
  }
];

export const INITIAL_CONFIG: any = {
  video_url: '',
  video_title: '',
  channel_name: '',
  hook_text_lines: [
    { content: 'HOOK LINE 1', emphasis: 'medium' },
    { content: 'HOOK LINE 2', emphasis: 'strong' },
    { content: 'HOOK LINE 3', emphasis: 'light' }
  ],
  selected_style_id: 'hype_mrbeast',
  custom_style_prompt: '',
  character_description: 'A generic presenter looking at the camera.',
  aspect_ratio: '16:9',
  reference_images: [],
  style_reference_images: []
};
