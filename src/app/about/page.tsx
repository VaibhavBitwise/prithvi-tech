export default function About() {
  return (
    <main className="min-h-screen bg-green-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-green-800 mb-6">About Prithvi Tech</h1>
        <div className="mb-6">
          <img
            src="/Sih_group_photo.jpeg"
            alt="SIH Group Photo"
            className="w-full max-w-md mx-auto rounded-lg shadow-lg"
          />
        </div>
        <p className="text-lg text-gray-700 mb-4">
          Prithvi Tech is an AI-powered assistant designed to support farmers and agricultural professionals in India.
          Our mission is to provide accurate, timely, and helpful information to enhance agricultural practices,
          improve crop yields, and promote sustainable farming.
        </p>
        <p className="text-lg text-gray-700 mb-4">
          As an interactive chatbot, Prithvi Tech offers real-time weather updates, market price tracking, expert advice on crops and pests,
          and soil data insights derived from satellite imagery and climate information. Additionally, our platform serves as a marketplace
          where you can buy and sell agricultural products directly.
        </p>
        <p className="text-lg text-gray-700">
          Join us in revolutionizing agriculture through technology and innovation.
        </p>
      </div>
    </main>
  );
}
