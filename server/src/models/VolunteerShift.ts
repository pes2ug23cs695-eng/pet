export type VolunteerShift = {
  _id: string;
  userId: string;
  date: Date;
  shift: 'Morning' | 'Afternoon' | 'Evening';
  taskDescription?: string | null;
  tasks: string[];
  hours: number;
  createdAt: Date;
  updatedAt: Date;
};
