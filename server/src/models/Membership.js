import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MembershipPlan',
      required: true,
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      required: true,
      unique: true,
    },
    planSnapshot: {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      durationDays: { type: Number, required: true },
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function validateEndDate(value) {
          return !this.startDate || value > this.startDate;
        },
        message: 'Membership end date must be after start date',
      },
    },
    status: {
      type: String,
      enum: ['active', 'upcoming', 'expired'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index({ userId: 1, status: 1, endDate: -1 });
membershipSchema.index({ status: 1, endDate: 1 });

const Membership = mongoose.model('Membership', membershipSchema);

export default Membership;
