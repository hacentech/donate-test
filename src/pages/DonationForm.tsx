import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Heart, CheckCircle2, AlertCircle } from 'lucide-react';
import './DonationForm.css';

const presetAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

export default function DonationForm() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        amount: ''
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [isCustomAmount, setIsCustomAmount] = useState(false);

    const handlePresetSelect = (amount: number) => {
        setFormData(prev => ({ ...prev, amount: amount.toString() }));
        setIsCustomAmount(false);
        setError('');
    };

    const handleCustomAmountClick = () => {
        setIsCustomAmount(true);
        setFormData(prev => ({ ...prev, amount: '' }));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Basic Validation
        if (!formData.first_name || !formData.last_name || !formData.phone || !formData.address || !formData.amount) {
            setError('يرجى ملء جميع الحقول المطلوبة');
            setLoading(false);
            return;
        }

        const amountNum = parseFloat(formData.amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            setError('يرجى إدخال مبلغ صحيح');
            setLoading(false);
            return;
        }

        try {
            const { error: insertError } = await supabase
                .from('donations')
                .insert([{
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    phone: formData.phone,
                    address: formData.address,
                    amount: amountNum,
                    status: 'pending' // Default status
                }]);

            if (insertError) throw insertError;

            setSuccess(true);
        } catch (err: any) {
            console.error('Donation error:', err);
            setError(err.message || 'حدث خطأ أثناء معالجة طلبك، يرجى المحاولة لاحقاً');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="donation-wrapper animate-fade-in">
                <div className="card success-card">
                    <div className="card-body success-body">
                        <CheckCircle2 size={64} className="success-icon" />
                        <h2 className="success-title">شكراً لك!</h2>
                        <p className="success-text">
                            تم استلام طلب التبرع الخاص بك بنجاح. سنتواصل معك قريباً لترتيب الاستلام.
                        </p>
                        <p className="success-amount">المبلغ: <strong>{formData.amount} دج</strong></p>
                        <button
                            className="btn btn-primary mt-6"
                            onClick={() => {
                                setSuccess(false);
                                setFormData({ first_name: '', last_name: '', phone: '', address: '', amount: '' });
                                setIsCustomAmount(false);
                            }}
                        >
                            تبرع آخر
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="donation-wrapper animate-fade-in">
            <div className="card form-card">
                <div className="card-header form-header">
                    <Heart className="header-icon" />
                    <h1 className="form-title">نموذج التبرع</h1>
                    <p className="form-subtitle">ساهم معنا في إحداث فرق. كل تبرع يشكل خطوة نحو الأمل.</p>
                </div>

                <div className="card-body">
                    {error && (
                        <div className="alert-error mb-6">
                            <AlertCircle size={20} className="ml-2" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="donation-form">
                        <div className="form-row">
                            <div className="form-group half-width">
                                <label className="form-label" htmlFor="first_name">الاسم</label>
                                <input
                                    type="text"
                                    id="first_name"
                                    name="first_name"
                                    className="form-input"
                                    placeholder="محمد"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group half-width">
                                <label className="form-label" htmlFor="last_name">اللقب</label>
                                <input
                                    type="text"
                                    id="last_name"
                                    name="last_name"
                                    className="form-input"
                                    placeholder="بن علي"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="phone">رقم الهاتف</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                className="form-input text-right-dir"
                                placeholder="0550 00 00 00"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="address">العنوان</label>
                            <textarea
                                id="address"
                                name="address"
                                className="form-input textarea-input"
                                placeholder="الجزائر العاصمة..."
                                rows={3}
                                value={formData.address}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group amount-group">
                            <label className="form-label">مبلغ التبرع:</label>
                            <div className="preset-grid">
                                {presetAmounts.map((amt) => (
                                    <button
                                        type="button"
                                        key={amt}
                                        className={`preset-btn ${!isCustomAmount && formData.amount === amt.toString() ? 'active' : ''}`}
                                        onClick={() => handlePresetSelect(amt)}
                                    >
                                        {amt} دج
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    className={`preset-btn custom-btn ${isCustomAmount ? 'active' : ''}`}
                                    onClick={handleCustomAmountClick}
                                >
                                    مبلغ آخر
                                </button>
                            </div>

                            <div className={`custom-amount-wrapper ${isCustomAmount ? 'visible' : ''}`}>
                                <input
                                    type="number"
                                    name="amount"
                                    className="form-input custom-amount-input"
                                    placeholder="أدخل المبلغ (دج)"
                                    value={isCustomAmount ? formData.amount : ''}
                                    onChange={handleChange}
                                    min="1"
                                    disabled={!isCustomAmount}
                                    required={isCustomAmount}
                                />
                                <span className="currency-suffix">دج</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary submit-btn mt-4"
                            disabled={loading}
                        >
                            {loading ? (
                                <>جاري المعالجة... <div className="spinner"></div></>
                            ) : (
                                'تبرع الآن'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
