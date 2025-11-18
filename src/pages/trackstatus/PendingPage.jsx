// export default PendingPage;
import { Box, Heading, Text, Button, VStack, Flex, Image } from "@chakra-ui/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ErrorPage from "../ErrorPage";
import instance from "../../api_instance";
import { showToast } from "../../components/toastService";
import approvalPendingImg from "../../assets/status/approval_pending.svg";
import approvalApprovedImg from "../../assets/status/approval_approved.svg";
import approvalPaymentImg from "../../assets/status/approval_payment.svg";
import deloitte_theme from "../../theme";
import DocumentRejectedPage from "./DocumentRejectedPage";

const PendingPage = () => {
  const navigate = useNavigate();
  const {
    document_flag,
    entity_id,
    user_id,
    username,
    entity_registration_number,
    created_at,
    updated_at,
  } = useSelector((state) => state.login);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [transactionId, setTransactionId] = useState("");
  const [copiedField, setCopiedField] = useState("");
  const [generatedUsername, setGeneratedUsername] = useState("");
  const [loading, setLoading] = useState(false);
  // Copy to clipboard
  const copyToClipboard = async (text, fieldName) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(""), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  // ============================
  // ✅ BILLDESK PAYMENT LOGIC
  // ============================
  const handlePayment = async () => {
    setPaymentStatus("processing");
    setLoading(true);

  try {	
    // 1️⃣ Call backend to create BillDesk order (your backend hits BillDesk Create Order API)
    const response = await instance.post(`/initiate`, {
      user_id,
      entity_id,
      amount: 5900, // can be dynamic
      payment_mode: "ONLINE",
    });

      if (response.status === 200 || response.status === 201) {
        const { bdOrderId, authToken } = response.data;
        if (!bdOrderId || !authToken) {
          throw new Error("Missing BillDesk orderId or authToken from backend");
        }

        // ✅ Ensure SDK is loaded
        if (!window.loadBillDeskSdk) {
          throw new Error("BillDesk SDK not loaded. Check your index.html setup.");
        }

      // 2️⃣ Prepare the BillDesk configuration object
      const flow_config = {
        merchantId: "XNIFTUAT", // ✅ UAT merchant ID
        bdOrderId,              // ✅ from backend
        authToken,              // ✅ from backend
        flowType: "payments",
        childWindow: true,      // open checkout in a popup window
        retryCount: 3,          // optional retries
        returnUrl: "https://49.50.109.30/v1/redirect",

        // // ✅ Merchant branding (optional but recommended)
        // merchantLogo:
        //   "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...your-logo-base64...",
        // // ✅ Customize available payment categories and options
        // prefs: {
        //   payment_categories: ["card", "nb", "upi"], // allowed options
        //   allowed_bins: ["459150", "525211"], // restrict BINs if needed
        // },

          // // ✅ Optional: Configure popular banks for Net Banking
          // netBanking: {
          //   showPopularBanks: "Y",
          //   popularBanks: ["Kotak Bank", "Axis Bank [Retail]", "HDFC Bank [Retail]"],
          // },

        // ✅ Callback function (when payment completes)
        
      };
	  const responseHandler = function (txn) {
  console.log("💳 BillDesk Transaction Callback Received:", txn);

  try {
    // Handle user closing the modal
    if (txn?.status === 111 || txn?.response === "window_closed") {
      showToast({
        title: "Payment Cancelled",
        description: "You closed the payment window before completing the transaction.",
        status: "warning",
      });
      setPaymentStatus("cancelled");
      return;
    }

    // Handle successful payment
    if (txn?.status === "0300" || txn?.response?.auth_status === "0300" || txn?.status_code === "0300") {
      console.log("✅ Payment Success Callback:", txn);

      // Optional: you can POST txn details to your backend for verification
      // await instance.post("/verify-payment", txn);

      showToast({
        title: "Payment Successful",
        description: "Your payment has been successfully processed.",
        status: "success",
      });

      setPaymentStatus("success");

      // Optional: store transaction ID or data
      if (txn?.response?.bdorderid) {
        setTransactionId(txn.response.bdorderid);
      }

      // Redirect user after short delay
      setTimeout(() => navigate("/formpage?type=login"), 2000);
      return;
    }

    // Handle payment failure
    const errorMessage =
      txn?.response?.transaction_error_desc ||
      txn?.response?.auth_status_desc ||
      txn?.status_message ||
      "Transaction failed or was cancelled.";

    console.error("❌ Payment Failure:", txn);

    showToast({
      title: "Payment Failed",
      description: errorMessage,
      status: "error",
    });

    setPaymentStatus("failed");
  } catch (err) {
    console.error("⚠️ Error in BillDesk Response Handler:", err);
    showToast({
      title: "Unexpected Error",
      description: "Something went wrong while processing the payment response.",
      status: "error",
    });
    setPaymentStatus("failed");
  }
};

      const config = {
	responseHandler: responseHandler,
	flowConfig: flow_config,
	flowType: "payments"
};

        // 3️⃣ Launch BillDesk Checkout
        console.log("🚀 Launching BillDesk SDK with config:", flow_config);
        window.loadBillDeskSdk(config);

        // 4️⃣ Show UI message while redirecting
        showToast({
          title: "Redirecting to BillDesk",
          description: "Please wait while we securely connect to the payment gateway.",
          status: "info",
        });
      } else {
        throw new Error("Unexpected backend response");
      }
    } catch (error) {
      console.error("❌ Payment initiation failed:", error);
      setPaymentStatus("failed");

    showToast({
      title: "Payment Error",
      description:
        error?.response?.data?.detail ||
        error?.message ||
        "Could not initiate payment. Please try again.",
      status: "error",
    });
  } finally {
    setLoading(false);
  }
};

// const handlePayment = async () => {
//   setPaymentStatus("processing");
//   setLoading(true);

//   try {
//     // 1️⃣ Call backend to create BillDesk order
//     const response = await instance.post(`/initiate`, {
//       user_id,
//       entity_id,
//       amount: 5900, // dynamic if needed
//       payment_mode: "ONLINE",
//     });

//     if (response.status !== 200 && response.status !== 201) {
//       throw new Error("Unexpected backend response from initiate API");
//     }

//     const { bdOrderId, authToken } = response.data;
//     if (!bdOrderId || !authToken) {
//       throw new Error("Missing BillDesk orderId or authToken from backend");
//     }

//     // 2️⃣ Ensure SDK is loaded
//     if (!window.loadBillDeskSdk) {
//       console.log("⚠️ BillDesk SDK not loaded, injecting script...");
//       await new Promise((resolve, reject) => {
//         const script = document.createElement("script");
//         script.src =
//           "https://uat1.billdesk.com/merchant-uat/sdk/dist/billdesksdk/billdesksdk.js";
//         script.onload = resolve;
//         script.onerror = () => reject("Failed to load BillDesk SDK");
//         document.body.appendChild(script);
//       });
//       console.log("✅ BillDesk SDK script loaded successfully");
//     }

//     // 3️⃣ Prepare the BillDesk configuration
//     const flow_config = {
//       merchantId: "XNIFTUAT",
//       bdOrderId,
//       authToken,
//       childWindow: false,
//       retryCount: 0,
//       returnUrl: "https://49.50.109.30/v1/redirect",
//       netBanking: { showPopularBanks: "N" },
//     };

//     // 4️⃣ Response handler (exactly like HTML logic, but React-safe)
//     const responseHandler = function (response) {
//       console.log("💳 Callback received status:", response.status);
//       console.log("💳 Callback txnResponse:", response.txnResponse);

//       if (response.status === 200) {
//         try {
//           const encodedres = btoa(JSON.stringify(response));

//           // Mimic BillDesk HTML postback (exactly same flow)
//           const form = document.createElement("form");
//           form.name = "pgresponse";
//           form.method = "POST";
//           form.action = "https://uat1.billdesk.com/merchant-uat/sdk/";

//           const input = document.createElement("input");
//           input.type = "hidden";
//           input.name = "encodedres";
//           input.value = encodedres;
//           form.appendChild(input);

//           document.body.appendChild(form);
//           form.submit();
//           document.body.removeChild(form);

//           showToast({
//             title: "Payment Processing",
//             description: "Redirecting to BillDesk...",
//             status: "info",
//           });
//         } catch (err) {
//           console.error("⚠️ Error while submitting payment form:", err);
//           showToast({
//             title: "Payment Error",
//             description: "Could not process BillDesk redirection.",
//             status: "error",
//           });
//         }
//       } else if (response.status === 111) {
//         showToast({
//           title: "Payment Cancelled",
//           description: "Modal Window Closed By User.",
//           status: "warning",
//         });
//         setPaymentStatus("cancelled");
//       } else {
//         showToast({
//           title: "Payment Failed",
//           description: "Error status apart from above.",
//           status: "error",
//         });
//         setPaymentStatus("failed");
//       }
//     };

//     // 5️⃣ Final BillDesk config
//     const config = {
//       responseHandler: responseHandler,
//       flowConfig: flow_config,
//       flowType: "payments",
//     };

//     // 6️⃣ Launch SDK
//     console.log("🚀 Launching BillDesk SDK with config:", flow_config);
//     window.loadBillDeskSdk(config);

//     // 7️⃣ Inform user visually
//     showToast({
//       title: "Connecting to BillDesk...",
//       description: "Launching secure payment window.",
//       status: "info",
//     });
//   } catch (error) {
//     console.error("❌ Payment initiation failed:", error);
//     setPaymentStatus("failed");

//     showToast({
//       title: "Payment Error",
//       description:
//         error?.response?.data?.detail ||
//         error?.message ||
//         "Could not initiate payment. Please try again.",
//       status: "error",
//     });
//   } finally {
//     setLoading(false);
//   }
// };



  // ============================
  // ✅ UI SECTION (Unchanged)
  // ============================
  return (
    <div style={{ padding: deloitte_theme.paddingX }}>
      {document_flag == 0 ? (
        // Approval Pending Section
        <div className="flex flex-row justify-evenly items-center">
          <div className="flex justify-center items-center">
            <img
              src={approvalPendingImg}
              alt="Approval Pending"
              className="w-[90%] max-w-[534px] h-auto object-contain"
            />
          </div>
          <div style={{ flex: "1", maxWidth: "50%" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "4%",
              }}
            >
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  backgroundColor: "#fb923c",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "3%",
                }}
              >
                <svg
                  style={{ width: "16px", height: "16px", color: "white" }}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span
                style={{
                  color: "#f97316",
                  fontWeight: "600",
                  fontSize: "1.125rem",
                }}
              >
                Approval Pending - Document in Review
              </span>
            </div>
            <h1
              style={{
                fontSize: "1.875rem",
                fontWeight: "bold",
                color: "#fb923c",
                marginBottom: "3%",
              }}
            >
              Awaiting Verification by BEE
            </h1>
            <p
              style={{
                color: "#6b7280",
                fontSize: "1.125rem",
                marginBottom: "4%",
              }}
            >
              Your Documents are under Review. You can make the payment once
              they are Verified.
            </p>
            <div style={{ marginBottom: "4%" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "2%",
                }}
              >
                <span style={{ color: "#6b7280" }}>
                  Application Submitted On:
                </span>
                <span style={{ color: "#1f2937" }}>
                  {created_at
                    ? new Date(created_at).toLocaleDateString("en-GB")
                    : "N/A"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#6b7280" }}>Last Updated On:</span>
                <span style={{ color: "#1f2937" }}>
                  {updated_at
                    ? new Date(updated_at).toLocaleDateString("en-GB")
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : document_flag == 1 ? (
        // Approved Documents — Payment section (UI unchanged)
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            maxWidth: "100%",
            gap: "5%",
            height: "100%",
          }}
        >
          <div
            style={{
              flex: "0 0 45%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <img
              src={
                paymentStatus === "success"
                  ? approvalPaymentImg
                  : approvalApprovedImg
              }
              alt={
                paymentStatus === "success"
                  ? "Payment Successful"
                  : "Documents Approved"
              }
              style={{
                width: "90%",
                maxWidth: "534px",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </div>

          <div style={{ flex: "1", maxWidth: "50%" }}>
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4%' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  backgroundColor: paymentStatus === 'success' ? '#3b82f6' : '#10b981',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '3%'
                }}>
                  {paymentStatus === 'success' ? (
                    <svg style={{ width: '16px', height: '16px', color: 'white' }} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                  ) : (
                    <svg style={{ width: '16px', height: '16px', color: 'white' }} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span style={{
                  color: paymentStatus === 'success' ? '#2563eb' : '#059669',
                  fontWeight: '600',
                  fontSize: '1.125rem'
                }}>
                  {paymentStatus === 'success' ? 'Payment Successful' : 'Documents Approved'}
                </span>
              </div>

              <h1 style={{
                fontSize: '1.875rem',
                fontWeight: 'bold',
                color: paymentStatus === 'success' ? '#2563eb' : '#059669',
                marginBottom: '3%'
              }}>
                {paymentStatus === 'success' ? 'Payment Completed Successfully!' : 'Documents Approved'}
              </h1>

              <p style={{ color: '#6b7280', fontSize: '1.125rem', marginBottom: '4%' }}>
                {paymentStatus === 'success'
                  ? 'Your payment has been processed successfully. Thank you for completing your registration!'
                  : 'Your registration have been Reviewed and Approved. You can make the payment now.'
                }
              </p>

              {/* Payment Invoice Section */}
              <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '4%', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', marginBottom: '4%' }}>
                <h3 style={{ color: '#374151', fontWeight: '500', marginBottom: '3%' }}>Payment Invoice</h3>

                <div style={{ marginBottom: '3%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2%' }}>
                    <span style={{ color: '#6b7280' }}>Amount:</span>
                    <span style={{ color: '#1f2937' }}>₹5,000</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2%' }}>
                    <span style={{ color: '#6b7280' }}>CGST (9%):</span>
                    <span style={{ color: '#1f2937' }}>₹450</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2%' }}>
                    <span style={{ color: '#6b7280' }}>SGST (9%):</span>
                    <span style={{ color: '#1f2937' }}>₹450</span>
                  </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '3% 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '1.125rem' }}>
                  <span>Total:</span>
                  <span style={{ color: paymentStatus === 'success' ? '#059669' : '#1f2937' }}>₹5,900</span>
                </div>

                {paymentStatus === 'success' && (
                  <div style={{ marginTop: '3%' }}>
                    <div style={{ padding: '3%', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', border: '1px solid #bbf7d0' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <svg style={{ width: '20px', height: '20px', color: '#059669', marginRight: '2%' }} fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span style={{ color: '#065f46', fontWeight: '500' }}>Payment Status: Completed</span>
                      </div>

                      {/* Transaction ID with copy button */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2%', padding: '2%', backgroundColor: 'white', borderRadius: '0.25rem', border: '1px solid #d1d5db' }}>
                        <div>
                          <span style={{ color: '#059669', fontSize: '0.875rem' }}>Transaction ID:</span>
                          <p style={{ fontWeight: '500', color: '#065f46', margin: '0' }}>{transactionId}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(transactionId, 'transaction')}
                          style={{ color: '#059669', padding: '0.25rem', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                          {copiedField === 'transaction' ? (
                            <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                              <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                            </svg>
                          )}
                        </button>
                      </div>

                      {/* Entity Registration Number with copy button */}
                      {entity_registration_number && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2%', padding: '2%', backgroundColor: 'white', borderRadius: '0.25rem', border: '1px solid #d1d5db' }}>
                          <div>
                            <span style={{ color: '#059669', fontSize: '0.875rem' }}>Entity Registration Number:</span>
                            <p style={{ fontWeight: '500', color: '#065f46', margin: '0' }}>{entity_registration_number}</p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(entity_registration_number, 'entity_reg_success')}
                            style={{ color: '#059669', padding: '0.25rem', border: 'none', background: 'none', cursor: 'pointer' }}
                          >
                            {copiedField === 'entity_reg_success' ? (
                              <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            ) : (
                              <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                              </svg>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Username with copy button */}
                      {(generatedUsername || username) && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2%', padding: '2%', backgroundColor: 'white', borderRadius: '0.25rem', border: '1px solid #d1d5db' }}>
                          <div>
                            <span style={{ color: '#059669', fontSize: '0.875rem' }}>Username:</span>
                            <p style={{ fontWeight: '500', color: '#065f46', margin: '0' }}>{generatedUsername || username}</p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(generatedUsername || username, 'username_success')}
                            style={{ color: '#059669', padding: '0.25rem', border: 'none', background: 'none', cursor: 'pointer' }}
                          >
                            {copiedField === 'username_success' ? (
                              <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            ) : (
                              <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                              </svg>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {
                // Successful Payment done
                paymentStatus === "success" ? (
                  <Button
                    colorScheme="blue"
                    size="lg"
                    width="100%"
                    onClick={() => navigate("/formpage?type=login")}
                  >
                    Go to Login
                  </Button>
                ) : paymentStatus === "failed" ? (
                  <VStack spacing={4}>
                    <div
                      style={{
                        padding: "3%",
                        backgroundColor: "#fef2f2",
                        borderRadius: "0.5rem",
                        border: "1px solid #fecaca",
                        width: "100%",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <svg
                          style={{
                            width: "20px",
                            height: "20px",
                            color: "#dc2626",
                            marginRight: "2%",
                          }}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span style={{ color: "#b91c1c", fontWeight: "500" }}>
                          Payment Failed
                        </span>
                      </div>
                      <p
                        style={{
                          color: "#dc2626",
                          fontSize: "0.875rem",
                          marginTop: "1%",
                          margin: "1% 0 0 0",
                        }}
                      >
                        Please try again or contact support
                      </p>
                    </div>
                    <Button
                      colorScheme="green"
                      size="lg"
                      width="100%"
                      onClick={() => {
                        setPaymentStatus(null);
                        handlePayment();
                      }}
                    >
                      Retry Payment
                    </Button>
                  </VStack>
                ) : (
                  <Button
                    colorScheme="green"
                    size="lg"
                    width="100%"
                    onClick={handlePayment}
                    isLoading={paymentStatus === "processing"}
                    loadingText="Processing Payment..."
                  >
                    Make Payment
                  </Button>
                )}
            </div>
          </div>
        </div>
      ) : document_flag == 2 ? (
        <DocumentRejectedPage />
      ) : (
        <ErrorPage statusCode={400} />
      )}
    </div>
  );
};

export default PendingPage;
