import React from "react";
import { Link } from "react-router-dom";
import { Lock, Zap, HardDrive } from "lucide-react";
import PageLayout, { Section } from "../components/PageLayout";

const highlights = [
  {
    icon: <Lock className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
    title: "Privacy-first",
    description:
      "Your files are processed in your browser whenever possible and are never persistently stored on our servers.",
  },
  {
    icon: <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    title: "Fast & free",
    description:
      "Every tool is free to use with no sign-up, no watermarks, and no waiting in queues.",
  },
  {
    icon: <HardDrive className="w-5 h-5 text-stone-700 dark:text-stone-300" />,
    title: "No storage limits",
    description:
      "We don't retain your data, so there are no upload caps or storage tiers to worry about.",
  },
];

const About = () => (
  <PageLayout
    title="About Us"
    subtitle="AllInOneConverter is a free, privacy-focused suite of PDF and image tools designed to run locally and cleanly."
  >
    <Section title="Our mission">
      <p>
        We believe everyday file conversions shouldn't require an account, a
        subscription, or handing your documents to a third party. AllInOneConverter
        brings a growing collection of PDF and image utilities together in one
        place — fast, free, and built to respect your privacy.
      </p>
    </Section>

    <Section title="What we offer">
      <p>
        From converting PDF pages to PNG images, merging and splitting
        documents, signing and watermarking files, to compressing, resizing,
        and converting images between formats — our tools cover the most common
        document and image tasks without clutter.
      </p>
    </Section>

    <Section title="Why people choose AllInOneConverter">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 not-prose">
        {highlights.map((item) => (
          <div
            key={item.title}
            className="p-5 rounded-2xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] flex items-center justify-center mb-3">
              {item.icon}
            </div>
            <h3 className="font-display font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-1">
              {item.title}
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </Section>

    <Section title="Explore our tools">
      <p>
        Ready to start processing your files? Explore our suite of simple, secure PDF and image utilities.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          to="/#tools"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
        >
          Explore the tools
        </Link>
      </div>
    </Section>
  </PageLayout>
);

export default About;
