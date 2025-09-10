import React, { useState } from 'react';

export interface PaymentPlan {
  id: string;
  name: string;
  credits: number;
  price: number;
  currency: string;
  popular?: boolean;
  description: string;
}

export const paymentPlans: PaymentPlan[] = [
  {
    id: 'basic',
    name: 'Basic Pack',
    credits: 25,
    price: 29,
    currency: 'ZAR',
    description: '25 AI generations'
  },
  {
    id: 'pro',
    name: 'Pro Pack',
    credits: 100,
    price: 99,
    currency: 'ZAR',
    popular: true,
    description: '100 AI generations + priority support'
  },
  {
    id: 'premium',
    name: 'Premium Pack',
    credits: 250,
    price: 199,
    currency: 'ZAR',
    description: '250 AI generations + unlimited deployments'
  }
];

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (credits: number) => void;
  userEmail?: string;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentSuccess,
  userEmail
}) => {
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'payfast' | 'bank'>('paypal');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const handlePlanSelect = (plan: PaymentPlan) => {
    setSelectedPlan(plan);
    setShowPaymentForm(true);
  };

  const handlePayPalPayment = async () => {
    if (!selectedPlan) return;
    
    setIsProcessing(true);
    
    try {
      // Simulate PayPal payment process
      // In reality, you'd integrate with PayPal SDK
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful payment
      onPaymentSuccess(selectedPlan.credits);
      onClose();
      alert(`Payment successful! ${selectedPlan.credits} credits added to your account.`);
    } catch (error) {
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayFastPayment = async () => {
    if (!selectedPlan) return;
    
    setIsProcessing(true);
    
    try {
      // Simulate PayFast payment redirect
      const paymentData = {
        merchant_id: 'your_payfast_merchant_id',
        merchant_key: 'your_payfast_merchant_key',
        amount: selectedPlan.price.toFixed(2),
        item_name: selectedPlan.name,
        item_description: selectedPlan.description,
        email_address: userEmail || 'user@example.com',
        return_url: window.location.href,
        cancel_url: window.location.href,
        notify_url: 'your_webhook_url'
      };
      
      // In a real implementation, you'd redirect to PayFast
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onPaymentSuccess(selectedPlan.credits);
      onClose();
      alert(`Payment successful! ${selectedPlan.credits} credits added to your account.`);
    } catch (error) {
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBankTransfer = () => {
    if (!selectedPlan) return;
    
    const bankDetails = `
Bank Transfer Details:
Bank: FNB
Account Name: Extern Flowstate
Account Number: 1234567890
Branch Code: 123456
Reference: ${userEmail || 'USER'}-${selectedPlan.id}-${Date.now()}
Amount: R${selectedPlan.price}

Please send proof of payment to payments@externflowstate.com
Credits will be added within 24 hours.
    `;
    
    alert(bankDetails);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 24,
        maxWidth: 600,
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'none',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            color: '#666'
          }}
        >
          ✕
        </button>

        {!showPaymentForm ? (
          <>
            <h2 style={{ marginBottom: 8, fontSize: 24, fontWeight: 600, color: '#333' }}>
              🚀 Get More Credits
            </h2>
            <p style={{ marginBottom: 24, color: '#666', fontSize: 16 }}>
              You've used all your free credits for today. Choose a plan to continue creating amazing websites!
            </p>

            {/* Payment Plans */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
              {paymentPlans.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => handlePlanSelect(plan)}
                  style={{
                    border: plan.popular ? '2px solid #007bff' : '1px solid #ddd',
                    borderRadius: 8,
                    padding: 16,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                    backgroundColor: plan.popular ? '#f8f9ff' : 'white'
                  }}
                >
                  {plan.popular && (
                    <div style={{
                      position: 'absolute',
                      top: -8,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#007bff',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      POPULAR
                    </div>
                  )}
                  
                  <h3 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 600, color: '#333' }}>
                    {plan.name}
                  </h3>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#007bff', marginBottom: 8 }}>
                    R{plan.price}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: '#28a745', marginBottom: 8 }}>
                    {plan.credits} Credits
                  </div>
                  <p style={{ fontSize: 14, color: '#666', margin: 0 }}>
                    {plan.description}
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 style={{ marginBottom: 8, fontSize: 24, fontWeight: 600, color: '#333' }}>
              Complete Payment
            </h2>
            <div style={{ marginBottom: 24, padding: 16, backgroundColor: '#f8f9fa', borderRadius: 8 }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 600 }}>
                {selectedPlan?.name}
              </h3>
              <p style={{ margin: 0, color: '#666' }}>
                {selectedPlan?.credits} credits for R{selectedPlan?.price}
              </p>
            </div>

            {/* Payment Method Selection */}
            <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600, color: '#333' }}>
              Choose Payment Method
            </h3>
            
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: 12, cursor: 'pointer' }}>
                <input
                  type="radio"
                  value="paypal"
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontSize: 16 }}>💳 PayPal (International)</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: 12, cursor: 'pointer' }}>
                <input
                  type="radio"
                  value="payfast"
                  checked={paymentMethod === 'payfast'}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontSize: 16 }}>🇿🇦 PayFast (South African)</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="radio"
                  value="bank"
                  checked={paymentMethod === 'bank'}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontSize: 16 }}>🏦 Bank Transfer</span>
              </label>
            </div>

            {/* Payment Actions */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowPaymentForm(false)}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 16,
                  fontWeight: 500
                }}
              >
                Back
              </button>
              
              <button
                onClick={
                  paymentMethod === 'paypal' ? handlePayPalPayment :
                  paymentMethod === 'payfast' ? handlePayFastPayment :
                  handleBankTransfer
                }
                disabled={isProcessing}
                style={{
                  flex: 2,
                  padding: '12px 24px',
                  backgroundColor: isProcessing ? '#ccc' : '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  fontSize: 16,
                  fontWeight: 500
                }}
              >
                {isProcessing ? 'Processing...' : 
                 paymentMethod === 'bank' ? 'Get Bank Details' : 
                 `Pay R${selectedPlan?.price}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
