import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { ArrowRight, Briefcase, CheckCircle, Eye, Shield, Target, TrendingUp } from "lucide-react";

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm mb-6">
              <Eye className="mr-2 h-4 w-4 text-logo-blue" />
              About SkillGo
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-6 text-foreground">
              About SkillGo
            </h1>

            <p className="mx-auto max-w-3xl text-base sm:text-lg text-foreground font-medium leading-relaxed mb-4">
              Turn what you do into proof of what you can do.
            </p>
            <p className="mx-auto max-w-3xl text-base text-muted-foreground leading-relaxed">
              SkillGo helps you capture real work and turn it into clear, trusted evidence of your skills—so others don’t have to guess what you’re capable of.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">Why SkillGo Exists</h2>
              <p className="text-foreground/70 leading-relaxed">
                People are doing meaningful work—at school, during attachment, and on the job.
                <br />
                But most of it is never clearly captured or understood.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 text-center space-y-3">
                  <CheckCircle className="h-8 w-8 text-logo-blue mx-auto" />
                  <p className="text-foreground/80 leading-relaxed">Students complete projects but can’t show what they’ve actually learned</p>
                </CardContent>
              </Card>
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 text-center space-y-3">
                  <Briefcase className="h-8 w-8 text-logo-blue mx-auto" />
                  <p className="text-foreground/80 leading-relaxed">Job seekers list skills that are hard to verify</p>
                </CardContent>
              </Card>
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 text-center space-y-3">
                  <Eye className="h-8 w-8 text-logo-blue mx-auto" />
                  <p className="text-foreground/80 leading-relaxed">Recruiters rely on signals that don’t fully reflect real ability</p>
                </CardContent>
              </Card>
            </div>

            <div className="text-center max-w-3xl mx-auto">
              <p className="text-foreground font-medium">The problem isn’t effort—it’s visibility and trust.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">What SkillGo Does</h2>
              <p className="text-foreground/70 leading-relaxed">
                SkillGo makes skills easier to see and trust by turning real work into structured, verifiable evidence.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border border-border bg-background">
                <CardContent className="p-6 text-center space-y-3">
                  <Target className="h-8 w-8 text-logo-gold mx-auto" />
                  <p className="text-foreground/80">Your tasks become proof of skill</p>
                </CardContent>
              </Card>
              <Card className="border border-border bg-background">
                <CardContent className="p-6 text-center space-y-3">
                  <Shield className="h-8 w-8 text-logo-gold mx-auto" />
                  <p className="text-foreground/80">Your approach becomes part of the story</p>
                </CardContent>
              </Card>
              <Card className="border border-border bg-background">
                <CardContent className="p-6 text-center space-y-3">
                  <TrendingUp className="h-8 w-8 text-logo-gold mx-auto" />
                  <p className="text-foreground/80">Your progress becomes visible over time</p>
                </CardContent>
              </Card>
            </div>

            <div className="max-w-3xl mx-auto text-center">
              <p className="text-foreground/70 leading-relaxed">
                This helps you clearly show what you can do—based on real work, not assumptions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">How It Helps</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="h-6 w-6 text-logo-blue" />
                    <h3 className="text-xl font-bold text-foreground">For individuals</h3>
                  </div>
                  <p className="text-foreground/70 leading-relaxed">
                    Build skills with direction, track your progress, and present clear proof of your ability.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <Briefcase className="h-6 w-6 text-logo-blue" />
                    <h3 className="text-xl font-bold text-foreground">For recruiters</h3>
                  </div>
                  <p className="text-foreground/70 leading-relaxed">
                    Access more reliable signals of skill and make better-informed decisions.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">What Makes It Different</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-foreground">Built on Real Work</h3>
                  <p className="text-foreground/70 leading-relaxed">Skills are captured as you apply them—not recreated in isolated tests.</p>
                </CardContent>
              </Card>
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-foreground">Clear and Verifiable</h3>
                  <p className="text-foreground/70 leading-relaxed">We focus on making skills easier to understand and trust.</p>
                </CardContent>
              </Card>
              <Card className="border-0 bg-background shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-foreground">Reflects Modern Work</h3>
                  <p className="text-foreground/70 leading-relaxed">Whether working independently or with tools, your output and thinking are both captured.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-logo-blue/5 to-logo-gold/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">Where This Leads</h2>
            <p className="text-lg text-foreground/70 leading-relaxed mb-8">
              We’re helping improve how skills are recognized—making it easier for individuals to show their ability and for recruiters to trust what they see.
            </p>
            <Button asChild size="lg" className="bg-gradient-to-r from-logo-blue to-logo-gold text-white px-8 py-6 font-bold">
              <Link to="/signin" className="flex items-center">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;
