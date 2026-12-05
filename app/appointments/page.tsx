"use client"

import { useState, useEffect } from "react"
import { Calendar, Clock, User, MapPin, Filter, Search, Star, Award, Shield, Heart, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Appointment {
  id: string
  title: string
  therapistName: string
  date: string
  time: string
  duration: number
  type: "individual" | "group" | "family" | "couples"
  status: "scheduled" | "completed" | "cancelled" | "rescheduled"
  notes?: string
  location: "in-person" | "video-call" | "phone"
  therapistEmail: string
  therapistPhone: string
}

interface Therapist {
  id: string
  name: string
  specialty: string[]
  rating: number
  experience: number
  availability: string[]
  image: string
  bio: string
  tier: "basic" | "professional" // New tier system
  price: number // Price per session (0 for basic)
  languages: string[]
  education: string
  certifications: string[]
  sessionTypes: string[]
  nextAvailable: string
}

const mockTherapists: Therapist[] = [
  // Basic Tier - Free Sessions (Less than 2 years experience)
  {
    id: "1",
    name: "Dr. Rahul Sharma",
    specialty: ["Anxiety", "Depression", "CBT"],
    rating: 4.2,
    experience: 1.5,
    availability: ["Monday", "Tuesday", "Wednesday", "Friday"],
    image: "/professional-therapist-man.jpg",
    bio: "Passionate intern specializing in helping young adults with anxiety and depression through cognitive behavioral therapy techniques.",
    tier: "basic",
    price: 0,
    languages: ["English", "Hindi"],
    education: "MD Psychiatry (Intern)",
    certifications: ["CBT Foundation"],
    sessionTypes: ["Individual", "Group"],
    nextAvailable: "Today 3:00 PM",
  },
  {
    id: "2",
    name: "Dr. Anita Patel",
    specialty: ["Relationships", "Family Therapy", "Communication"],
    rating: 4.7,
    experience: 1.8,
    availability: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
    image: "/professional-therapist-woman-hispanic.jpg",
    bio: "Dedicated intern focusing on couples therapy and relationship issues with a compassionate approach.",
    tier: "basic",
    price: 0,
    languages: ["English", "Hindi", "Gujarati"],
    education: "MD Psychiatry (Intern)",
    certifications: ["Family Therapy Basics"],
    sessionTypes: ["Individual", "Couples"],
    nextAvailable: "Tomorrow 10:00 AM",
  },
  {
    id: "3",
    name: "Dr. Priya Singh",
    specialty: ["Stress Management", "Mindfulness", "Youth Counseling"],
    rating: 4.4,
    experience: 1.2,
    availability: ["Monday", "Wednesday", "Friday", "Sunday"],
    image: "/professional-therapist-woman.png",
    bio: "Enthusiastic intern specializing in stress management and mindfulness techniques for students and young professionals.",
    tier: "basic",
    price: 0,
    languages: ["English", "Hindi", "Punjabi"],
    education: "MD Psychiatry (Intern)",
    certifications: ["Mindfulness Training"],
    sessionTypes: ["Individual", "Group"],
    nextAvailable: "Today 5:00 PM",
  },
  // Professional Tier - Paid Sessions (2+ years experience)
  {
    id: "4",
    name: "Dr. Sarah Johnson",
    specialty: ["Clinical Psychology", "Trauma", "PTSD"],
    rating: 4.9,
    experience: 8,
    availability: ["Monday", "Tuesday", "Wednesday", "Friday"],
    image: "/professional-therapist-woman.png",
    bio: "Senior clinical psychologist with extensive experience in trauma therapy and PTSD treatment using evidence-based approaches.",
    tier: "professional",
    price: 499,
    languages: ["English"],
    education: "PhD Clinical Psychology",
    certifications: ["EMDR Certified", "Trauma Specialist", "CBT Advanced"],
    sessionTypes: ["Individual", "Couples", "Family"],
    nextAvailable: "Tomorrow 2:00 PM",
  },
  {
    id: "5",
    name: "Dr. Michael Chen",
    specialty: ["Addiction", "Behavioral Therapy", "Crisis Intervention"],
    rating: 4.8,
    experience: 12,
    availability: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
    image: "/professional-therapist-man.jpg",
    bio: "Expert addiction counselor and behavioral therapist with over 12 years of experience in crisis intervention and recovery programs.",
    tier: "professional",
    price: 599,
    languages: ["English", "Mandarin"],
    education: "PhD Psychology, Addiction Specialist",
    certifications: ["Addiction Counselor", "Crisis Intervention", "DBT Certified"],
    sessionTypes: ["Individual", "Group", "Family"],
    nextAvailable: "Today 4:00 PM",
  },
  {
    id: "6",
    name: "Dr. Emily Rodriguez",
    specialty: ["Marriage Counseling", "Family Systems", "Relationship Expert"],
    rating: 4.9,
    experience: 15,
    availability: ["Monday", "Wednesday", "Thursday", "Friday"],
    image: "/professional-therapist-woman-hispanic.jpg",
    bio: "Leading marriage and family therapist with 15 years of experience helping couples and families build stronger relationships.",
    tier: "professional",
    price: 699,
    languages: ["English", "Spanish"],
    education: "PhD Marriage & Family Therapy",
    certifications: ["Gottman Method", "EFT Certified", "Family Systems"],
    sessionTypes: ["Couples", "Family", "Individual"],
    nextAvailable: "Tomorrow 11:00 AM",
  },
]

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [selectedTier, setSelectedTier] = useState<"all" | "basic" | "professional">("all")
  const [bookingForm, setBookingForm] = useState({
    date: "",
    time: "",
    type: "individual" as const,
    location: "video-call" as const,
    notes: "",
  })

  // Load mock appointments
  useEffect(() => {
    const mockAppointments: Appointment[] = [
      {
        id: "1",
        title: "Anxiety Management Session",
        therapistName: "Dr. Sarah Johnson",
        date: "2024-01-15",
        time: "10:00",
        duration: 60,
        type: "individual",
        status: "scheduled",
        location: "video-call",
        therapistEmail: "sarah.johnson@relixify.com",
        therapistPhone: "+1 (555) 123-4567",
        notes: "Focus on breathing techniques and coping strategies",
      },
      {
        id: "2",
        title: "Couples Therapy",
        therapistName: "Dr. Emily Rodriguez",
        date: "2024-01-12",
        time: "14:00",
        duration: 90,
        type: "couples",
        status: "completed",
        location: "in-person",
        therapistEmail: "emily.rodriguez@relixify.com",
        therapistPhone: "+1 (555) 987-6543",
      },
    ]
    setAppointments(mockAppointments)
  }, [])

  const handleBookAppointment = () => {
    if (!selectedTherapist || !bookingForm.date || !bookingForm.time) return

    const newAppointment: Appointment = {
      id: Date.now().toString(),
      title: `${bookingForm.type.charAt(0).toUpperCase() + bookingForm.type.slice(1)} Therapy Session`,
      therapistName: selectedTherapist.name,
      date: bookingForm.date,
      time: bookingForm.time,
      duration: bookingForm.type === "couples" || bookingForm.type === "family" ? 90 : 60,
      type: bookingForm.type,
      status: "scheduled",
      location: bookingForm.location,
      therapistEmail: `${selectedTherapist.name.toLowerCase().replace(" ", ".")}@relixify.com`,
      therapistPhone: "+1 (555) 123-4567",
      notes: bookingForm.notes,
    }

    setAppointments((prev) => [...prev, newAppointment])
    setIsBookingOpen(false)
    setBookingForm({ date: "", time: "", type: "individual", location: "video-call", notes: "" })
    setSelectedTherapist(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "rescheduled":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.therapistName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "all" || apt.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const upcomingAppointments = appointments
    .filter((apt) => apt.status === "scheduled" && new Date(apt.date) >= new Date())
    .slice(0, 3)

  const filteredTherapists = mockTherapists.filter((therapist) => {
    const matchesSearch =
      therapist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      therapist.specialty.some((spec) => spec.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesTier = selectedTier === "all" || therapist.tier === selectedTier
    return matchesSearch && matchesTier
  })

  const basicTherapists = mockTherapists.filter((t) => t.tier === "basic")
  const professionalTherapists = mockTherapists.filter((t) => t.tier === "professional")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Professional Appointments</h1>
            <p className="text-gray-600 dark:text-gray-300">
              Choose from free intern sessions or premium professional consultations
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-green-600">500+</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Verified Professionals</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-blue-600">10,000+</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Successful Sessions</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-yellow-600">4.9★</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Average Rating</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-purple-600">24/7</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Support Available</div>
          </Card>
        </div>

        <Tabs defaultValue="appointments" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="appointments">My Appointments</TabsTrigger>
            <TabsTrigger value="book">Book Session</TabsTrigger>
            <TabsTrigger value="therapists">Find Therapists</TabsTrigger>
          </TabsList>

          {/* My Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Upcoming</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="text-2xl font-bold">
                        {appointments.filter((a) => a.status === "completed").length}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <User className="h-8 w-8 text-purple-600" />
                    <div>
                      <p className="text-2xl font-bold">{new Set(appointments.map((a) => a.therapistName)).size}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Therapists</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Appointments List */}
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => (
                <Card key={appointment.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-semibold">{appointment.title}</h3>
                          <Badge className={getStatusColor(appointment.status)}>{appointment.status}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>{appointment.therapistName}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(appointment.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>
                              {appointment.time} ({appointment.duration}min)
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span className="capitalize">{appointment.location.replace("-", " ")}</span>
                          </div>
                        </div>
                        {appointment.notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{appointment.notes}</p>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {appointment.status === "scheduled" && (
                          <>
                            <Button variant="outline" size="sm">
                              Reschedule
                            </Button>
                            <Button variant="outline" size="sm">
                              Cancel
                            </Button>
                          </>
                        )}
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Book Session Tab */}
          <TabsContent value="book" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="relative overflow-hidden border-2 border-green-200 dark:border-green-800">
                <div className="absolute top-4 right-4">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">FREE</Badge>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-6 w-6 text-green-600" />
                    Basic Sessions
                  </CardTitle>
                  <CardDescription>Connect with our dedicated intern doctors for free consultations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">Intern doctors with 1-2 years experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">45-minute sessions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">Supervised by senior professionals</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600 mt-4">₹0</div>
                    <p className="text-xs text-gray-500">Perfect for first-time therapy or ongoing support</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden border-2 border-purple-200 dark:border-purple-800">
                <div className="absolute top-4 right-4">
                  <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                    PREMIUM
                  </Badge>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-6 w-6 text-purple-600" />
                    Professional Sessions
                  </CardTitle>
                  <CardDescription>Work with experienced professionals for specialized care</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">Senior doctors with 5+ years experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">60-minute sessions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">Specialized treatment approaches</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600 mt-4">₹499 - ₹699</div>
                    <p className="text-xs text-gray-500">Advanced therapy for complex conditions</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Booking Form */}
            <Card>
              <CardHeader>
                <CardTitle>Book a New Session</CardTitle>
                <CardDescription>
                  Schedule your next therapy session with one of our qualified therapists
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="session-type">Session Type</Label>
                      <Select
                        value={bookingForm.type}
                        onValueChange={(value: any) => setBookingForm((prev) => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="individual">Individual Therapy</SelectItem>
                          <SelectItem value="couples">Couples Therapy</SelectItem>
                          <SelectItem value="family">Family Therapy</SelectItem>
                          <SelectItem value="group">Group Therapy</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="location">Session Format</Label>
                      <Select
                        value={bookingForm.location}
                        onValueChange={(value: any) => setBookingForm((prev) => ({ ...prev, location: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="video-call">Video Call</SelectItem>
                          <SelectItem value="phone">Phone Call</SelectItem>
                          <SelectItem value="in-person">In-Person</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="date">Preferred Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={bookingForm.date}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, date: e.target.value }))}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    <div>
                      <Label htmlFor="time">Preferred Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={bookingForm.time}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, time: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any specific topics or concerns you'd like to discuss..."
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
                {selectedTherapist && (
                  <Card className="bg-blue-50 dark:bg-blue-900/20">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <img
                          src={selectedTherapist.image || "/placeholder.svg"}
                          alt={selectedTherapist.name}
                          className="w-12 h-12 rounded-full"
                        />
                        <div>
                          <h4 className="font-semibold">{selectedTherapist.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {selectedTherapist.specialty.join(", ")}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                <div className="flex space-x-4">
                  <Button
                    onClick={handleBookAppointment}
                    disabled={!selectedTherapist || !bookingForm.date || !bookingForm.time}
                    className="flex-1"
                  >
                    Book Appointment
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedTherapist(null)}>
                    Choose Therapist
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Find Therapists Tab */}
          <TabsContent value="therapists" className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search therapists by name or specialty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedTier} onValueChange={(value: any) => setSelectedTier(value)}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Therapists</SelectItem>
                  <SelectItem value="basic">Basic (Free)</SelectItem>
                  <SelectItem value="professional">Professional (Paid)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedTier === "all" && (
              <>
                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Heart className="h-5 w-5 text-green-600" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Basic Sessions - Free</h2>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      {basicTherapists.length} Available
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {basicTherapists.map((therapist) => (
                      <TherapistCard key={therapist.id} therapist={therapist} onSelect={setSelectedTherapist} />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="h-5 w-5 text-purple-600" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Professional Sessions - Premium
                    </h2>
                    <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                      {professionalTherapists.length} Available
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {professionalTherapists.map((therapist) => (
                      <TherapistCard key={therapist.id} therapist={therapist} onSelect={setSelectedTherapist} />
                    ))}
                  </div>
                </div>
              </>
            )}

            {selectedTier !== "all" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTherapists.map((therapist) => (
                  <TherapistCard key={therapist.id} therapist={therapist} onSelect={setSelectedTherapist} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function TherapistCard({ therapist, onSelect }: { therapist: Therapist; onSelect: (therapist: Therapist) => void }) {
  return (
    <Card
      className={`hover:shadow-lg transition-all duration-300 relative overflow-hidden ${
        therapist.tier === "professional"
          ? "border-purple-200 dark:border-purple-800"
          : "border-green-200 dark:border-green-800"
      }`}
    >
      {/* Tier indicator */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          therapist.tier === "professional"
            ? "bg-gradient-to-r from-purple-500 to-pink-500"
            : "bg-gradient-to-r from-green-500 to-blue-500"
        }`}
      />

      {/* Price badge */}
      <div className="absolute top-4 right-4">
        {therapist.tier === "basic" ? (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">FREE</Badge>
        ) : (
          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
            ₹{therapist.price}
          </Badge>
        )}
      </div>

      <CardContent className="p-6">
        <div className="text-center space-y-4">
          <img
            src={therapist.image || "/placeholder.svg"}
            alt={therapist.name}
            className="w-20 h-20 rounded-full mx-auto border-4 border-white shadow-lg"
          />
          <div>
            <h3 className="text-lg font-semibold">{therapist.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{therapist.experience} years experience</p>
            <div className="flex items-center justify-center space-x-1 mt-1">
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
              <span className="text-sm font-medium">{therapist.rating}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap gap-1 justify-center">
              {therapist.specialty.slice(0, 2).map((spec) => (
                <Badge key={spec} variant="secondary" className="text-xs">
                  {spec}
                </Badge>
              ))}
              {therapist.specialty.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{therapist.specialty.length - 2} more
                </Badge>
              )}
            </div>

            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <div>Languages: {therapist.languages.join(", ")}</div>
              <div>Next: {therapist.nextAvailable}</div>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{therapist.bio}</p>
          </div>

          <div className="space-y-2">
            <div
              className={`text-lg font-bold ${
                therapist.tier === "professional" ? "text-purple-600" : "text-green-600"
              }`}
            >
              {therapist.tier === "basic" ? "FREE SESSION" : `₹${therapist.price}/session`}
            </div>

            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    View Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{therapist.name}</DialogTitle>
                    <DialogDescription>
                      {therapist.tier === "basic" ? "Intern Doctor" : "Senior Professional"} • {therapist.experience}{" "}
                      years experience
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={therapist.image || "/placeholder.svg"}
                        alt={therapist.name}
                        className="w-16 h-16 rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span>{therapist.rating} rating</span>
                        </div>
                        <div className="text-sm text-gray-600">{therapist.languages.join(", ")}</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">About</h4>
                      <p className="text-sm text-gray-600">{therapist.bio}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Education & Certifications</h4>
                      <p className="text-sm text-gray-600 mb-1">{therapist.education}</p>
                      <div className="flex flex-wrap gap-1">
                        {therapist.certifications.map((cert) => (
                          <Badge key={cert} variant="outline" className="text-xs">
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Specializations</h4>
                      <div className="flex flex-wrap gap-1">
                        {therapist.specialty.map((spec) => (
                          <Badge key={spec} className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button
                onClick={() => onSelect(therapist)}
                size="sm"
                className={`flex-1 ${
                  therapist.tier === "professional"
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {therapist.tier === "basic" ? "Book Free" : `Book ₹${therapist.price}`}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
