# Vercel Deployment Checklist

## ✅ Pre-Deployment Verification

### Code Quality
- ✅ Build passes: `npm run build`
- ✅ Linting passes: `npm run lint`
- ✅ TypeScript compiles without errors
- ✅ All dependencies in package.json

### Vercel Compatibility
- ✅ No hardcoded localhost URLs
- ✅ All API keys from environment variables
- ✅ No required file system writes (only safe temp logs)
- ✅ Serverless-compatible libraries only
- ✅ Function duration: 30 seconds (within limits)
- ✅ `vercel.json` configured properly
- ✅ `next.config.ts` has serverExternalPackages for pdf-parse

### Environment Variables Required

**Production (Vercel):**
```
CONVERT_API_SECRET=your-convert-api-secret
GROQ_API_KEY=your-groq-api-key
```

**What Happens Without Each:**
- Without `CONVERT_API_SECRET`: DOCX → PDF conversions fail (other conversions work)
- Without `GROQ_API_KEY`: AI Summary button hidden (conversions still work)

## 🚀 Deployment Steps

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Import to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings

### 3. Configure Environment Variables
In Vercel project settings:
1. Go to Settings → Environment Variables
2. Add `CONVERT_API_SECRET` (Production)
3. Add `GROQ_API_KEY` (Production)
4. Save

### 4. Deploy
- Click "Deploy"
- Wait ~2 minutes for build
- Your app will be live at `your-project.vercel.app`

## 📋 Post-Deployment Testing

Test these features on the live URL:

### Core Conversions
- [ ] PDF → DOCX (upload a PDF, select DOCX)
- [ ] PDF → TXT (upload a PDF, select TXT)
- [ ] DOCX → PDF (upload a DOCX, select PDF)
- [ ] TXT → PDF (upload a TXT, select PDF)

### AI Feature
- [ ] AI Summary button appears (if GROQ_API_KEY is set)
- [ ] Click "Generate AI Summary" after conversion
- [ ] Verify real AI summary appears (not error)

### Error Handling
- [ ] Upload invalid file (should show error)
- [ ] Upload file > 5MB (should show error)
- [ ] Try conversion without API keys (appropriate error)

## 🔧 Troubleshooting

### Build Fails on Vercel

**Check:**
- All dependencies in package.json
- No import errors in code
- TypeScript compiles locally

**Fix:**
```bash
# Test build locally
npm run build

# If successful, commit and redeploy
git add .
git commit -m "Fix build"
git push
```

### API Routes Return 500

**Check:**
- Environment variables are set in Vercel
- Variable names match exactly (case-sensitive)
- API keys are valid

**Fix:**
- Go to Vercel Settings → Environment Variables
- Verify both keys are present
- Redeploy: Deployments → ... → Redeploy

### AI Summary Not Working

**Check:**
- `GROQ_API_KEY` is set in Vercel
- Key is valid (test with `node setup-groq.js` locally)
- Check Vercel function logs for errors

**Fix:**
- Get new key from console.groq.com
- Update in Vercel environment variables
- Redeploy

### DOCX → PDF Fails

**Check:**
- `CONVERT_API_SECRET` is set
- ConvertAPI has remaining quota (250/month free)

**Fix:**
- Check quota at convertapi.com
- Regenerate key if needed
- Update in Vercel

## 🎯 Success Criteria

Your deployment is successful when:
- ✅ App loads at Vercel URL
- ✅ All 4 conversion types work
- ✅ AI Summary generates (if key is set)
- ✅ No errors in Vercel function logs
- ✅ Mobile-responsive

## 📊 Monitoring

**Vercel Dashboard:**
- Check "Functions" tab for API route performance
- Monitor "Analytics" for usage
- Review "Logs" for errors

**Free Tier Limits:**
- ConvertAPI: 250 conversions/month
- Groq: 30 requests/min, 14,400/day
- Vercel: 100 GB bandwidth, unlimited requests

---

## 🎉 Ready to Deploy!

All checks passed. The application is:
- ✅ Built successfully
- ✅ Vercel-compatible
- ✅ Documented
- ✅ Ready for production

Deploy with confidence!
