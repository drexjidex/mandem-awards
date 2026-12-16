# Mandem Awards 2026 - deploy on Vercel

1. Put photos in the avatars folder, square, named Uche.jpg, Vine.jpg, Ene.jpg, Ini.jpg, Demilade.jpg, Tishe.jpg, Donbright.jpg, Bola.jpg, Lolade.jpg, Thierry.jpg, Collins.jpg
2. Push this folder to a GitHub repo (or run `npx vercel` inside the folder).
3. On vercel.com: Add New > Project > import the repo > Deploy.
4. In the project: Storage (or Marketplace) > add Upstash Redis (free plan) > connect it to the project. This adds the database keys automatically.
5. Settings > Environment Variables > add ADMIN_KEY with any secret word you pick.
6. Deployments > Redeploy so the keys and ADMIN_KEY take effect.
7. Send the site link to the GC.

Admin (hold results, reset votes): open https://YOUR-SITE.vercel.app/?admin=YOUR_ADMIN_KEY once on your phone. A Setup tab appears. Reset all votes before you send the link out.

Note: there are no logins. Anyone with the link can vote as any name, so keep the link in the GC.
