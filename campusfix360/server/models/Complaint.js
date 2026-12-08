import mongoose from 'mongoose';

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    by: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Assigned', 'In Progress', 'Resolved'],
      required: true,
    },
    at: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Electrical', 'Water', 'Wi-Fi', 'Cleanliness', 'Furniture', 'Other'],
      required: true,
    },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: null },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Low',
    },
    priorityScore: { type: Number, default: 10 },
    urgentReason: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Assigned', 'In Progress', 'Resolved'],
      default: 'Submitted',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    supportCount: { type: Number, default: 1 },
    assignedTo: { type: String, default: '' },
    remarks: [remarkSchema],
    timeline: [timelineSchema],
    rating: { type: Number, min: 1, max: 5, default: null },
    feedback: { type: String, default: '', trim: true },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

export default mongoose.model('Complaint', complaintSchema);
