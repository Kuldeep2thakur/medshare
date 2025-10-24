'use client';

import Image from 'next/image';
import {
  HeartHandshake,
  ListPlus,
  ScanSearch,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import MedicineCard from '@/components/medicine-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, limit, query, where } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { Skeleton } from '@/components/ui/skeleton';

const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

const testimonials = [
  {
    name: 'Priya S.',
    role: 'Donor',
    avatar: 'https://picsum.photos/seed/testimonial1/100/100',
    text: "MedShare Hub made it so easy to donate my mother's unused medicines. It feels great knowing they're helping someone in need instead of going to waste.",
  },
  {
    name: 'Ankit R.',
    role: 'Buyer',
    avatar: 'https://picsum.photos/seed/testimonial2/100/100',
    text: 'I found life-saving medication for my father at a fraction of the cost. The verification process gave me peace of mind. Truly a revolutionary platform.',
  },
  {
    name: 'Dr. Sharma',
    role: 'NGO Partner',
    avatar: 'https://picsum.photos/seed/testimonial3/100/100',
    text: 'Our NGO relies on donations, and MedShare Hub has become an invaluable resource for sourcing verified medicines for our community health camps.',
  },
];

export default function Home() {
  const firestore = useFirestore();

  const medicinesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'medicines'),
        where('status', '==', 'available'),
        limit(4)
    );
  }, [firestore]);

  const { data: medicines, isLoading } = useCollection(medicinesQuery);


  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="relative w-full h-[60vh] md:h-[70vh]">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-headline tracking-tight">
              Share Health, Share Hope
            </h1>
            <p className="mt-4 max-w-2xl text-lg md:text-xl font-body">
              A community platform for donating and sourcing essential medicines
              safely and affordably.
            </p>
            <div className="mt-8 flex w-full max-w-xl items-center space-x-2">
              <Input
                type="search"
                placeholder="Search for medicines..."
                className="flex-1 bg-white/90 text-black placeholder:text-gray-500"
              />
              <Button asChild type="submit" size="lg" className="bg-primary hover:bg-primary/90">
                <Link href="/medicines">
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </Link>
              </Button>
            </div>
            <div className="mt-6 flex gap-4">
              <Button variant="default" size="lg" asChild className="bg-accent hover:bg-accent/90">
                <Link href="/add-medicine">Donate Medicine</Link>
              </Button>
              <Button variant="secondary" size="lg">Request Medicine</Button>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-12 md:py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline text-foreground">
                How It Works
              </h2>
              <p className="mt-2 text-lg text-muted-foreground font-body">
                A simple, secure process in three easy steps.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <ListPlus className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-headline text-foreground">
                  1. List Your Medicine
                </h3>
                <p className="mt-2 text-muted-foreground font-body">
                  Safely list your unused, unexpired medicines for donation or
                  at a minimal cost.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <ScanSearch className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-headline text-foreground">
                  2. AI-Powered Verification
                </h3>
                <p className="mt-2 text-muted-foreground font-body">
                  Our smart system verifies packaging and expiry to ensure
                  safety and quality for everyone.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <HeartHandshake className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-headline text-foreground">
                  3. Connect & Transact
                </h3>
                <p className="mt-2 text-muted-foreground font-body">
                  Communicate directly with those in need or NGOs to arrange a
                  seamless handover.
                </p>
              </div>
            </div>
          </div>
        </section>
        
        <section id="medicines" className="py-12 md:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline text-foreground">
                Featured Medicines
              </h2>
              <p className="mt-2 text-lg text-muted-foreground font-body">
                Browse recently added medicines available from our community.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {isLoading && Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-[225px] w-full rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
              {medicines?.map((medicine) => (
                <MedicineCard key={medicine.id} medicine={medicine as any} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Button size="lg" variant="outline" asChild>
                <Link href="/medicines">View All Medicines</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="why-us" className="py-12 md:py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-headline text-foreground">
                  Why Choose MedShare Hub?
                </h2>
                <p className="mt-4 text-lg text-muted-foreground font-body">
                  We are committed to building a trustworthy and impactful
                  community for healthcare support.
                </p>
                <div className="mt-8 space-y-6">
                  <div className="flex items-start gap-4">
                    <ShieldCheck className="h-8 w-8 text-accent mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="text-xl font-headline">Verified & Safe</h3>
                      <p className="text-muted-foreground font-body">
                        Every listing is checked for quality and authenticity, ensuring peace of mind for all users.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Users className="h-8 w-8 text-accent mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="text-xl font-headline">Community Driven</h3>
                      <p className="text-muted-foreground font-body">
                        Be part of a movement to reduce medical waste and make healthcare more accessible.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <HeartHandshake className="h-8 w-8 text-accent mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="text-xl font-headline">Direct Impact</h3>
                      <p className="text-muted-foreground font-body">
                        Your contribution directly helps individuals and NGOs, making a tangible difference in lives.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative h-80 lg:h-96 rounded-lg overflow-hidden shadow-lg">
                <Image
                  src="https://picsum.photos/seed/whyus/600/800"
                  alt="Pharmacist helping a customer"
                  fill
                  className="object-cover"
                  data-ai-hint="pharmacist help"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="testimonials" className="py-12 md:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline text-foreground">
                Voices of Our Community
              </h2>
              <p className="mt-2 text-lg text-muted-foreground font-body">
                See what our users have to say about their experience.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="bg-white overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <Avatar>
                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                        <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="ml-4">
                        <p className="font-bold font-headline">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </div>
                    <blockquote className="font-body text-foreground/80 italic border-l-4 border-primary pl-4">
                      {testimonial.text}
                    </blockquote>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-primary/80 text-primary-foreground py-12 md:py-20">
          <div className="container mx-auto text-center px-4">
            <h2 className="text-3xl md:text-4xl font-headline">
              Ready to Make a Difference?
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg font-body">
              Join MedShare Hub today to donate your unused medicines or find
              the support you need.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/add-medicine">Become a Donor</Link>
              </Button>
              <Button size="lg" variant="secondary">
                Register as an NGO
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

    