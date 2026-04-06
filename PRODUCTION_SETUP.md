# 🚀 Production Setup Guide

## 📋 **Required Steps for Live Payment Processing**

### 1. **Set Environment Variables in Supabase**

**🔗 Direct Link:** https://supabase.com/dashboard/project/knyvpcsbdalfdvtjaqhr/settings/functions

**📍 Navigation Path:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select project: `knyvpcsbdalfdvtjaqhr`
3. Click **Settings** (gear icon in sidebar)
4. Click **Edge Functions**
5. Click **Environment Variables** tab
6. Click **Add Variable** for each:

### 2. **Environment Variables to Add**

```
# Stripe Production Credentials
STRIPE_SECRET_KEY = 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
STRIPE_WEBHOOK_SECRET = whsec_tndRTBZaVtQVG3boEXkJu8e3IJdDGrgH

# These should already exist (verify they're present):
SUPABASE_URL = https://knyvpcsbdalfdvtjaqhr.supabase.co
SUPABASE_SERVICE_ROLE_KEY = [your-service-role-key]
```

### 3. **Verification Steps**

After adding the Stripe environment variables:

1. **Test a small payment** ($0.01 - $1.00)
2. **Check the browser console** for any errors
3. **Verify order creation** in admin dashboard
4. **Confirm payment status** updates correctly

### 4. **What's Already Configured**

✅ **Frontend**: Updated to use production Stripe SDK  
✅ **Edge Functions**: Updated for live payment processing with Stripe  
✅ **Database**: Order management and status tracking  
✅ **Security**: Proper credential isolation  

### 5. **Production Features**

- **Real Credit Card Processing**: Live transactions through Stripe
- **Order Management**: Full order lifecycle tracking
- **Error Handling**: Production-ready error responses
- **Security**: Private tokens never exposed to frontend
- **Idempotency**: Prevents duplicate charges

### 6. **Testing Recommendations**

1. **Start Small**: Test with $0.01 amounts first
2. **Different Cards**: Test Visa, MasterCard, Amex
3. **Error Cases**: Test declined cards, invalid data
4. **Order Flow**: Verify complete checkout process

### 7. **Support**

If you encounter issues:
- Check browser console for errors
- Verify environment variables are set correctly
- Ensure Stripe credentials are active
- Test with different payment methods

---

**🎯 Once Stripe environment variables are added, your payment system will be fully operational for live transactions!**